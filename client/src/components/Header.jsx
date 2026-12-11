import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  Search,
  Menu,
  X,
  User,
  LogOut,
  Plus,
  Compass,
  ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { signOutUserStart, deleteUserSuccess, deleteUserFailure } from '@/redux/user/userSlice';

export default function Header() {
  const { currentUser } = useSelector((state) => state.user);
  const [searchTerm, setSearchTerm] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowSearchModal(false);
  }, [location.pathname]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    navigate(`/search?searchTerm=${encodeURIComponent(searchTerm.trim())}`);
    setShowSearchModal(false);
  };

  const handleSignOut = async () => {
    try {
      dispatch(signOutUserStart());
      const res = await fetch('/api/auth/signout');
      const data = await res.json();
      if (data.success === false) {
        dispatch(deleteUserFailure(data.message));
        return;
      }
      dispatch(deleteUserSuccess(data));
      navigate('/');
    } catch (error) {
      dispatch(deleteUserFailure(error.message));
    }
  };

  const navLinks = [
    { name: 'Featured', path: '/' },
    { name: 'Properties', path: '/search' },
    { name: 'Philosophy', path: '/about' },
  ];

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 w-full transition-all duration-300',
          isScrolled
            ? 'bg-background/90 backdrop-blur-md border-b border-border/70 py-3 shadow-[0_2px_15px_-4px_rgba(0,0,0,0.03)]'
            : 'bg-background/95 border-b border-border/40 py-4'
        )}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-8 flex items-center justify-between">
          {/* Brand Logo - High Fashion Architectural Typography */}
          <Link to="/" className="flex items-center gap-2 group">
            <span className="font-serif text-2xl tracking-[0.18em] uppercase font-light text-foreground group-hover:text-accent transition-colors">
              Estate<span className="font-semibold text-accent">Vista</span>
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={cn(
                    'text-[12px] uppercase tracking-[0.15em] font-medium transition-colors relative py-1',
                    isActive
                      ? 'text-foreground font-semibold after:absolute after:bottom-0 after:left-0 after:w-full after:h-[1.5px] after:bg-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions: Quick Search, Theme Toggle, User */}
          <div className="hidden md:flex items-center gap-4">
            <button
              onClick={() => setShowSearchModal(true)}
              className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-border/80 text-muted-foreground hover:text-foreground hover:border-foreground/30 text-xs transition-colors"
              aria-label="Search properties"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="text-[11px] tracking-wider uppercase font-medium">Search</span>
              <kbd className="hidden lg:inline-block text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground border border-border">
                ⌘K
              </kbd>
            </button>

            <ThemeToggle />

            {/* Prominent Quick "List Property" Action Button */}
            <Link to="/create-listing">
              <Button
                size="sm"
                className="rounded-full px-3.5 py-1.5 h-8 text-[11px] uppercase tracking-wider font-semibold shadow-sm flex items-center gap-1.5 bg-foreground text-background hover:bg-foreground/90 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>List Property</span>
              </Button>
            </Link>

            {currentUser ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2.5 pl-2 pr-1 py-1 rounded-full border border-border hover:border-foreground/40 transition-colors focus:outline-none">
                    <span className="text-xs font-medium tracking-wide max-w-[100px] truncate">
                      {currentUser.username}
                    </span>
                    <Avatar className="h-7 w-7 border border-border">
                      <AvatarImage src={currentUser.avatar} alt={currentUser.username} />
                      <AvatarFallback className="text-[10px] font-semibold bg-muted text-foreground">
                        {currentUser.username?.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 rounded-xl mt-2 border-border/80 shadow-lg">
                  <DropdownMenuLabel className="font-normal text-xs text-muted-foreground">
                    Signed in as <span className="font-semibold text-foreground block">{currentUser.email}</span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/profile')} className="cursor-pointer text-xs py-2">
                    <User className="mr-2 h-4 w-4" />
                    <span>Dashboard & Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/create-listing')} className="cursor-pointer text-xs py-2">
                    <Plus className="mr-2 h-4 w-4" />
                    <span>Publish Residence</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-xs py-2 text-destructive focus:text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Sign Out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/sign-in"
                  className="text-xs uppercase tracking-[0.14em] font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Sign In
                </Link>
                <Link to="/sign-up">
                  <Button size="sm" className="rounded-full text-xs uppercase tracking-wider font-semibold px-4 h-8 shadow-none">
                    Join
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile triggers */}
          <div className="flex md:hidden items-center gap-2">
            <Link to="/create-listing">
              <Button size="sm" variant="outline" className="rounded-full px-2.5 h-7 text-[10px] uppercase font-semibold flex items-center gap-1 border-border">
                <Plus className="h-3 w-3" />
                <span>List</span>
              </Button>
            </Link>
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 text-foreground"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border/70 bg-background/98 px-6 py-5 space-y-4">
            <div className="flex flex-col space-y-3">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="text-xs uppercase tracking-[0.18em] font-medium py-1.5 text-muted-foreground hover:text-foreground"
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <div className="pt-4 border-t border-border/60">
              {currentUser ? (
                <div className="space-y-3">
                  <div className="text-xs text-muted-foreground">
                    Signed in as <span className="font-semibold text-foreground">{currentUser.username}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Link to="/profile">
                      <Button variant="outline" size="sm" className="w-full text-xs">
                        Dashboard
                      </Button>
                    </Link>
                    <Link to="/create-listing">
                      <Button size="sm" className="w-full text-xs">
                        Post Listing
                      </Button>
                    </Link>
                  </div>
                  <button
                    onClick={handleSignOut}
                    className="text-xs text-destructive hover:underline pt-1 block"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link to="/sign-in">
                    <Button variant="outline" size="sm" className="w-full text-xs uppercase tracking-wider">
                      Sign In
                    </Button>
                  </Link>
                  <Link to="/sign-up">
                    <Button size="sm" className="w-full text-xs uppercase tracking-wider">
                      Create Account
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Elegant Minimalist Search Overlay Modal */}
      {showSearchModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-24 px-4 animate-in fade-in duration-200">
          <div className="w-full max-w-xl bg-card border border-border/80 rounded-2xl shadow-2xl p-5 relative space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <span className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold">
                Explore The Collection
              </span>
              <button
                onClick={() => setShowSearchModal(false)}
                className="text-muted-foreground hover:text-foreground text-xs p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="flex items-center gap-3">
              <Search className="h-4 w-4 text-muted-foreground ml-1" />
              <input
                type="text"
                autoFocus
                placeholder="Search by city, neighborhood, or property title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none py-1"
              />
              <Button type="submit" size="sm" className="rounded-lg text-xs font-semibold px-4">
                Explore
              </Button>
            </form>

            <div className="pt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
              <span className="text-[11px] uppercase tracking-wider self-center mr-1">Suggested:</span>
              {['Penthouse', 'Villa', 'Cabin', 'Loft', 'For Rent', 'For Sale'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    navigate(`/search?searchTerm=${encodeURIComponent(tag)}`);
                    setShowSearchModal(false);
                  }}
                  className="px-2.5 py-1 rounded-md bg-secondary hover:bg-muted text-foreground text-[11px] font-medium transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
