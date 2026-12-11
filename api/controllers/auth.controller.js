import crypto from 'crypto';
import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import User from '../models/user.model.js';
import { errorHandler } from '../utils/error.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const sanitizeUser = (userDoc) => {
  const obj = userDoc.toObject ? userDoc.toObject() : { ...userDoc._doc };
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpires;
  delete obj.__v;
  return obj;
};

const issueSession = (res, userDoc, statusCode = 200) => {
  const token = jwt.sign({ id: userDoc._id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
  return res
    .cookie('access_token', token, COOKIE_OPTIONS)
    .status(statusCode)
    .json(sanitizeUser(userDoc));
};

export const signup = async (req, res, next) => {
  try {
    const username = (req.body.username || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!username || !email || !password) {
      return next(errorHandler(400, 'Username, email, and password are required.'));
    }

    if (username.length < 2 || username.length > 40) {
      return next(errorHandler(400, 'Username must be between 2 and 40 characters.'));
    }

    if (!EMAIL_REGEX.test(email)) {
      return next(errorHandler(400, 'Please enter a valid email address.'));
    }

    if (password.length < 6) {
      return next(errorHandler(400, 'Password must be at least 6 characters long.'));
    }

    const existingEmail = await User.findOne({
      email: { $regex: `^${escapeRegex(email)}$`, $options: 'i' },
    });
    if (existingEmail) {
      return next(
        errorHandler(
          409,
          'An account with this email already exists. Please log in or reset your password.'
        )
      );
    }

    const existingUsername = await User.findOne({
      username: { $regex: `^${escapeRegex(username)}$`, $options: 'i' },
    });
    if (existingUsername) {
      return next(errorHandler(409, 'This username is already taken. Please choose another.'));
    }

    const hashedPassword = await bcryptjs.hash(password, 10);
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
    });

    await newUser.save();
    return issueSession(res, newUser, 201);
  } catch (error) {
    next(error);
  }
};

export const signin = async (req, res, next) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!email || !password) {
      return next(errorHandler(400, 'Email and password are required.'));
    }

    const validUser = await User.findOne({
      email: { $regex: `^${escapeRegex(email)}$`, $options: 'i' },
    });
    if (!validUser) {
      return next(errorHandler(404, 'No account found with this email address.'));
    }

    const validPassword = await bcryptjs.compare(password, validUser.password);
    if (!validPassword) {
      return next(errorHandler(401, 'Incorrect password. Try again or reset your password.'));
    }

    return issueSession(res, validUser, 200);
  } catch (error) {
    next(error);
  }
};

export const google = async (req, res, next) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    if (!email) {
      return next(errorHandler(400, 'Google account email is required.'));
    }

    const existingUser = await User.findOne({
      email: { $regex: `^${escapeRegex(email)}$`, $options: 'i' },
    });

    if (existingUser) {
      return issueSession(res, existingUser, 200);
    }

    const generatedPassword = crypto.randomBytes(16).toString('hex');
    const hashedPassword = await bcryptjs.hash(generatedPassword, 10);
    const baseName = (req.body.name || email.split('@')[0])
      .replace(/[^a-zA-Z0-9]/g, '')
      .toLowerCase()
      .slice(0, 20) || 'user';
    const uniqueUsername = `${baseName}${crypto.randomBytes(2).toString('hex')}`;

    const newUser = new User({
      username: uniqueUsername,
      email,
      password: hashedPassword,
      avatar: req.body.photo || undefined,
    });

    await newUser.save();
    return issueSession(res, newUser, 200);
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    if (!email || !EMAIL_REGEX.test(email)) {
      return next(errorHandler(400, 'Please enter a valid email address.'));
    }

    const user = await User.findOne({
      email: { $regex: `^${escapeRegex(email)}$`, $options: 'i' },
    });

    if (!user) {
      return next(errorHandler(404, 'No account found with this email address.'));
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    await user.save();

    const origin = req.headers.origin || `${req.protocol}://${req.get('host')}`;
    const resetUrl = `${origin}/reset-password/${rawToken}`;

    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM || `"EstateVista" <${process.env.SMTP_USER}>`,
        to: user.email,
        subject: 'Reset your EstateVista password',
        html: `
          <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
            <h2>Reset your password</h2>
            <p>We received a request to reset the password for <strong>${user.email}</strong>.</p>
            <p><a href="${resetUrl}" style="display:inline-block;padding:10px 18px;background:#18181b;color:#fff;text-decoration:none;border-radius:8px;">Set a new password</a></p>
            <p style="font-size:12px;color:#71717a;">This link expires in 15 minutes. If you didn't request this, you can safely ignore this email.</p>
          </div>
        `,
      });

      return res.status(200).json({
        success: true,
        delivery: 'email',
        message: 'A password reset link has been sent to your email address.',
      });
    }

    // When no SMTP provider is configured, allow direct reset token continuation
    return res.status(200).json({
      success: true,
      delivery: 'direct',
      resetToken: rawToken,
      message: 'Account verified. Please enter your new password below.',
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    if (!token) {
      return next(errorHandler(400, 'Reset token is missing.'));
    }

    if (!password || password.length < 6) {
      return next(errorHandler(400, 'New password must be at least 6 characters long.'));
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return next(
        errorHandler(400, 'This password reset session is invalid or has expired. Please try again.')
      );
    }

    user.password = await bcryptjs.hash(password, 10);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    return issueSession(res, user, 200);
  } catch (error) {
    next(error);
  }
};

export const signOut = async (req, res, next) => {
  try {
    res.clearCookie('access_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });
    res.status(200).json({ message: 'Logged out successfully.' });
  } catch (error) {
    next(error);
  }
};
