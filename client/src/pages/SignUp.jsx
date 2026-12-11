import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import OAuth from '../components/OAuth';
import { clearAuthError, signInSuccess } from '../redux/user/userSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function SignUp() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleChange = (e) => {
    if (error) setError(null);
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const username = formData.username.trim();
    const email = formData.email.trim();
    const password = formData.password;

    if (!username || !email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (username.length < 2) {
      setError('Username must be at least 2 characters.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, email, password }),
      });
      const data = await res.json();
      if (!res.ok || data.success === false) {
        setLoading(false);
        setError(data.message || 'Could not create account.');
        return;
      }

      setLoading(false);
      if (data && data._id) {
        dispatch(signInSuccess(data));
        toast.success('Account created! Welcome to EstateVista.');
        navigate('/');
      } else {
        toast.success('Account created! Please log in.');
        navigate('/sign-in');
      }
    } catch (err) {
      setLoading(false);
      setError('Unable to reach server. Please try again.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-14 px-6 bg-background">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl p-8 sm:p-10 shadow-sm space-y-7">
        <div className="text-center space-y-1.5">
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-foreground">
            Create an account
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            List properties, save favorites, and schedule visits directly with owners.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" autoComplete="on">
          <div className="space-y-1.5">
            <Label htmlFor="signup-username" className="text-xs font-medium text-foreground">
              Full name or username
            </Label>
            <Input
              type="text"
              id="signup-username"
              name="username"
              autoComplete="nickname"
              placeholder="e.g. Aarav Mehta"
              required
              value={formData.username}
              onChange={handleChange}
              className="rounded-xl h-11 text-sm bg-background"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="signup-email" className="text-xs font-medium text-foreground">
              Email address
            </Label>
            <Input
              type="email"
              id="signup-email"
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
            <Label htmlFor="signup-password" className="text-xs font-medium text-foreground">
              Password
            </Label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                id="signup-password"
                name="password"
                autoComplete="new-password"
                placeholder="At least 6 characters"
                minLength={6}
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
                <Loader2 className="h-4 w-4 animate-spin" /> Creating account...
              </span>
            ) : (
              'Create account'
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
          Already have an account?{' '}
          <Link to="/sign-in" className="text-foreground font-semibold hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
