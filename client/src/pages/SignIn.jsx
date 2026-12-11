import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import {
  clearAuthError,
  signInStart,
  signInSuccess,
  signInFailure,
} from '../redux/user/userSlice';
import OAuth from '../components/OAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function SignIn() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const { loading, error } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleChange = (e) => {
    if (error) dispatch(clearAuthError());
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      dispatch(signInStart());
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email.trim(),
          password: formData.password,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.success === false) {
        dispatch(signInFailure(data.message || 'Unable to log in.'));
        return;
      }
      dispatch(signInSuccess(data));
      toast.success(`Welcome back, ${data.username}`);
      navigate('/');
    } catch (err) {
      dispatch(signInFailure('Unable to reach server. Please try again.'));
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-14 px-6 bg-background">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl p-8 sm:p-10 shadow-sm space-y-7">
        <div className="text-center space-y-1.5">
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-foreground">
            Log in
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Access your listings, saved properties, and account settings.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="signin-email" className="text-xs font-medium text-foreground">
              Email address
            </Label>
            <Input
              type="email"
              id="signin-email"
              name="email"
              autoComplete="email"
              placeholder="name@example.com"
              required
              value={formData.email}
              onChange={handleChange}
              className="rounded-xl h-11 text-sm bg-background"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="signin-password" className="text-xs font-medium text-foreground">
                Password
              </Label>
              <Link
                to="/forgot-password"
                className="text-xs text-brand hover:underline font-medium"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                id="signin-password"
                name="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                value={formData.password}
                onChange={handleChange}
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

          <Button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl text-sm font-medium h-11 mt-2"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Logging in...
              </span>
            ) : (
              'Log in'
            )}
          </Button>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-card px-3 text-muted-foreground">or</span>
            </div>
          </div>

          <OAuth />
        </form>

        <p className="text-center text-xs text-muted-foreground pt-1">
          Don&apos;t have an account?{' '}
          <Link to="/sign-up" className="text-foreground font-semibold hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
