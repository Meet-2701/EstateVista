import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

const exploreLinks = [
  { label: 'Home', href: '/' },
  { label: 'All Properties', href: '/search' },
  { label: 'Special Offers', href: '/search?offer=true' },
  { label: 'About', href: '/about' },
];

const categoryLinks = [
  { label: 'Homes for Sale', href: '/search?type=sale' },
  { label: 'Homes for Rent', href: '/search?type=rent' },
  { label: 'Furnished', href: '/search?furnished=true' },
  { label: 'With Parking', href: '/search?parking=true' },
];

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      toast.success('Subscribed to new listing alerts.');
      setTimeout(() => setSubscribed(false), 3500);
    }
  };

  return (
    <footer className="mt-auto border-t border-border bg-card text-foreground">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-3.5">
            <Link to="/" className="inline-block">
              <span className="font-serif text-2xl tracking-[0.1em] uppercase font-medium text-foreground">
                Estate<span className="text-brand font-semibold">Vista</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              Discover verified homes, apartments, and villas for sale and rent with transparent pricing and direct owner contact.
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              {exploreLinks.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              {categoryLinks.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Listing Alerts
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Get notified when new homes and price drops are added.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <Input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="rounded-xl text-sm bg-background h-10"
              />
              <Button type="submit" size="sm" className="rounded-xl text-xs font-semibold h-10 px-4 shrink-0">
                {subscribed ? 'Joined' : 'Join'}
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-border/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} EstateVista. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/search" className="hover:text-foreground transition-colors">
              Browse Properties
            </Link>
            <Link to="/create-listing" className="hover:text-foreground transition-colors">
              List a Property
            </Link>
            <Link to="/about" className="hover:text-foreground transition-colors">
              About
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
