import bcryptjs from 'bcryptjs';
import User from '../models/user.model.js';
import Listing from '../models/listing.model.js';
import { errorHandler } from '../utils/error.js';
import { sanitizeUser } from './auth.controller.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const test = (req, res) => {
  res.json({
    message: 'API route is working.',
  });
};

export const updateUser = async (req, res, next) => {
  if (req.user.id !== req.params.id) {
    return next(errorHandler(401, 'You can only update your own account.'));
  }

  try {
    const updateFields = {};

    if (typeof req.body.username === 'string' && req.body.username.trim()) {
      const username = req.body.username.trim();
      if (username.length < 2 || username.length > 40) {
        return next(errorHandler(400, 'Username must be between 2 and 40 characters.'));
      }
      const existingUsername = await User.findOne({
        _id: { $ne: req.params.id },
        username: { $regex: `^${escapeRegex(username)}$`, $options: 'i' },
      });
      if (existingUsername) {
        return next(errorHandler(409, 'This username is already taken.'));
      }
      updateFields.username = username;
    }

    if (typeof req.body.email === 'string' && req.body.email.trim()) {
      const email = req.body.email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return next(errorHandler(400, 'Please enter a valid email address.'));
      }
      const existingEmail = await User.findOne({
        _id: { $ne: req.params.id },
        email: { $regex: `^${escapeRegex(email)}$`, $options: 'i' },
      });
      if (existingEmail) {
        return next(errorHandler(409, 'An account with this email already exists.'));
      }
      updateFields.email = email;
    }

    if (typeof req.body.avatar === 'string' && req.body.avatar.trim()) {
      updateFields.avatar = req.body.avatar.trim();
    }

    if (typeof req.body.password === 'string' && req.body.password.length > 0) {
      if (req.body.password.length < 6) {
        return next(errorHandler(400, 'New password must be at least 6 characters long.'));
      }
      updateFields.password = await bcryptjs.hash(req.body.password, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true }
    );

    if (!updatedUser) {
      return next(errorHandler(404, 'User not found.'));
    }

    res.status(200).json(sanitizeUser(updatedUser));
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  if (req.user.id !== req.params.id) {
    return next(errorHandler(401, 'You can only delete your own account.'));
  }

  try {
    await Listing.deleteMany({ userRef: req.params.id });
    await User.findByIdAndDelete(req.params.id);
    res.clearCookie('access_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });
    res.status(200).json({ message: 'Account deleted.' });
  } catch (error) {
    next(error);
  }
};

export const getUserListings = async (req, res, next) => {
  if (req.user.id !== req.params.id) {
    return next(errorHandler(401, 'You can only view your own listings.'));
  }

  try {
    const listings = await Listing.find({ userRef: req.params.id }).sort({ createdAt: -1 });
    res.status(200).json(listings);
  } catch (error) {
    next(error);
  }
};

export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(errorHandler(404, 'User not found.'));

    res.status(200).json(sanitizeUser(user));
  } catch (error) {
    next(error);
  }
};
