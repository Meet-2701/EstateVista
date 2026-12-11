import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import OAuth from '../components/OAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function SignUp() {
  const [formData, setFormData] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success === false) {
        setLoading(false);
        setError(data.message);
        return;
      }
      setLoading(false);
      navigate('/sign-in');
    } catch (err) {
      setLoading(false);
      setError(err.message);
    }
  };

  return (
    <div className="min-h-[calc(100vh-120px)] flex items-center justify-center py-16 px-6 bg-background">
      <div className="w-full max-w-md bg-card border border-border/80 rounded-2xl p-8 sm:p-10 shadow-sm space-y-8">
        <div className="text-center space-y-2">
          <span className="text-[10px] uppercase tracking-[0.22em] text-accent font-semibold block">
            Membership
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-foreground">
            Request an Account
          </h2>
          <p className="text-xs text-muted-foreground font-light">
            Gain full access to unlisted properties, direct host messaging, and mortgage estimation tools.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="username" className="text-xs uppercase tracking-wider text-muted-foreground">
              Username
            </Label>
            <Input
              type="text"
              id="username"
              placeholder="e.g. alexander"
              required
              onChange={handleChange}
              className="rounded-xl h-11 text-sm bg-background"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs uppercase tracking-wider text-muted-foreground">
              Email Address
            </Label>
            <Input
              type="email"
              id="email"
              placeholder="name@example.com"
              required
              onChange={handleChange}
              className="rounded-xl h-11 text-sm bg-background"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-xs uppercase tracking-wider text-muted-foreground">
              Password
            </Label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                id="password"
                placeholder="••••••••"
                required
                onChange={handleChange}
                className="rounded-xl h-11 pr-10 text-sm bg-background"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full py-5 rounded-xl text-xs uppercase tracking-widest font-semibold h-11 mt-2"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Registering...
              </span>
            ) : (
              'Create Account'
            )}
          </Button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border/80" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
              <span className="bg-card px-3 text-muted-foreground">Or</span>
            </div>
          </div>

          <OAuth />
        </form>

        <p className="text-center text-xs text-muted-foreground pt-2">
          Already hold membership?{' '}
          <Link to="/sign-in" className="text-foreground font-semibold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
