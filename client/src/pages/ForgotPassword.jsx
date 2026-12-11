import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { signInSuccess } from '../redux/user/userSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function ForgotPassword() {
  const { token: urlToken } = useParams();
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState(urlToken || '');
  const [emailSentNotice, setEmailSentNotice] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleRequestReset = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();

      if (!res.ok || data.success === false) {
        setLoading(false);
        setError(data.message || 'Unable to process password reset.');
        return;
      }

      setLoading(false);
      if (data.resetToken) {
        setResetToken(data.resetToken);
      } else {
        setEmailSentNotice(true);
      }
    } catch {
      setLoading(false);
      setError('Unable to reach server. Please try again.');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: resetToken,
          password,
        }),
      });
      const data = await res.json();

      if (!res.ok || data.success === false) {
        setLoading(false);
        setError(data.message || 'Unable to reset password.');
        return;
      }

      setLoading(false);
      if (data && data._id) {
        dispatch(signInSuccess(data));
        toast.success('Your password has been updated and you are now logged in.');
        navigate('/');
      } else {
        toast.success('Your password has been updated. Please log in.');
        navigate('/sign-in');
      }
    } catch {
      setLoading(false);
      setError('Unable to reach server. Please try again.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-14 px-6 bg-background">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl p-8 sm:p-10 shadow-sm space-y-6">
        <Link
          to="/sign-in"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to log in</span>
        </Link>

        {emailSentNotice ? (
          <div className="space-y-4 text-center py-4">
            <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
            <h1 className="font-serif text-3xl font-normal text-foreground">Check your inbox</h1>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              We sent a password reset link to <strong className="text-foreground">{email}</strong>.
              The link will expire in 15 minutes.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setEmailSentNotice(false);
                setEmail('');
              }}
              className="rounded-xl text-xs"
            >
              Try another email
            </Button>
          </div>
        ) : resetToken ? (
          <>
            <div className="space-y-1.5">
              <h1 className="font-serif text-3xl font-normal text-foreground">
                Set a new password
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {email
                  ? `Choose a new password for ${email}.`
                  : 'Enter a new password for your account.'}
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="new-password" className="text-xs font-medium text-foreground">
                  New password
                </Label>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    id="new-password"
                    name="new-password"
                    autoComplete="new-password"
                    placeholder="At least 6 characters"
                    minLength={6}
                    required
                    value={password}
                    onChange={(e) => {
                      if (error) setError(null);
                      setPassword(e.target.value);
                    }}
                    className="rounded-xl h-11 pr-10 text-sm bg-background"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirm-password" className="text-xs font-medium text-foreground">
                  Confirm new password
                </Label>
                <Input
                  type={showPassword ? 'text' : 'password'}
                  id="confirm-password"
                  name="confirm-password"
                  autoComplete="new-password"
                  placeholder="Re-enter your new password"
                  minLength={6}
                  required
                  value={confirmPassword}
                  onChange={(e) => {
                    if (error) setError(null);
                    setConfirmPassword(e.target.value);
                  }}
                  className="rounded-xl h-11 text-sm bg-background"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl text-sm font-medium h-11 mt-2"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Updating password...
                  </span>
                ) : (
                  'Update password & log in'
                )}
              </Button>
            </form>
          </>
        ) : (
          <>
            <div className="space-y-1.5">
              <h1 className="font-serif text-3xl font-normal text-foreground">
                Reset your password
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Enter the email address associated with your account to set a new password.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleRequestReset} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="reset-email" className="text-xs font-medium text-foreground">
                  Email address
                </Label>
                <Input
                  type="email"
                  id="reset-email"
                  name="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  required
                  value={email}
                  onChange={(e) => {
                    if (error) setError(null);
                    setEmail(e.target.value);
                  }}
                  className="rounded-xl h-11 text-sm bg-background"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl text-sm font-medium h-11"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Verifying account...
                  </span>
                ) : (
                  'Continue'
                )}
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
