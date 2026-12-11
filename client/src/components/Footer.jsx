import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const quickLinks = [
  { label: 'Curated Portfolio', href: '/' },
  { label: 'All Residences', href: '/search' },
  { label: 'Architectural Heritage', href: '/about' },
  { label: 'Special Opportunities', href: '/search?offer=true' },
];

const categories = [
  { label: 'Prime Estates for Sale', href: '/search?type=sale' },
  { label: 'Executive Long-Term Leases', href: '/search?type=rent' },
  { label: 'Furnished Residences', href: '/search?furnished=true' },
  { label: 'Dedicated Parking Estates', href: '/search?parking=true' },
];

const legal = [
  { label: 'Privacy Accord', href: '#' },
  { label: 'Terms of Representation', href: '#' },
  { label: 'Regulatory Filings', href: '#' },
];

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3500);
    }
  };

  return (
    <footer className="relative mt-auto border-t border-border/80 bg-card text-foreground">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          {/* Brand & Manifesto (4 cols) */}
          <div className="lg:col-span-5 space-y-5">
            <Link to="/" className="inline-block">
              <span className="font-serif text-2xl tracking-[0.18em] uppercase font-light text-foreground">
                Estate<span className="font-semibold text-accent">Vista</span>
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-muted-foreground font-light leading-relaxed max-w-sm">
              An architectural marketplace dedicated to curated residential holdings, waterfront estates, and historic urban lofts.
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
              <Globe className="h-3.5 w-3.5 text-accent" />
              <span className="tracking-wide">Global representation across premier international metropolitan markets.</span>
            </div>
          </div>

          {/* Catalog Routing (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground block">
              The Catalog
            </span>
            <ul className="space-y-2.5 text-xs">
              {quickLinks.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 group"
                  >
                    <ArrowRight className="h-2.5 w-2.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-accent" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground block">
              Categories
            </span>
            <ul className="space-y-2.5 text-xs">
              {categories.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 group"
                  >
                    <ArrowRight className="h-2.5 w-2.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-accent" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Private Dispatch (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground block">
              The Private Dispatch
            </span>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Curated off-market debuts, architectural retrospectives, and capital forecasts.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <Input
                type="email"
                placeholder="Enter email address..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="rounded-xl text-xs bg-background h-10"
              />
              <Button type="submit" size="sm" className="w-full rounded-xl text-xs uppercase tracking-wider font-semibold h-9">
                {subscribed ? 'Inscribed in Dispatch' : 'Subscribe to Dispatch'}
              </Button>
            </form>
          </div>
        </div>

        {/* Hairline Bottom Bar */}
        <div className="mt-16 pt-6 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-muted-foreground">
          <p>© {new Date().getFullYear()} EstateVista Group Inc. Designed for discerning architecture.</p>
          <div className="flex items-center gap-6">
            {legal.map((item) => (
              <a key={item.label} href={item.href} className="hover:text-foreground transition-colors">
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
