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
  Heart,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSavedListings } from '@/lib/savedListings';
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
import {
  signOutUserStart,
  signOutUserSuccess,
  signOutUserFailure,
} from '@/redux/user/userSlice';
import { toast } from 'sonner';

export default function Header() {
  const { currentUser } = useSelector((state) => state.user);
  const { savedCount } = useSavedListings();
  const [searchTerm, setSearchTerm] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowSearchModal((prev) => !prev);
      } else if (e.key === 'Escape') {
        setShowSearchModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowSearchModal(false);
  }, [location.pathname, location.search]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    navigate(trimmed ? `/search?searchTerm=${encodeURIComponent(trimmed)}` : '/search');
    setShowSearchModal(false);
  };

  const handleSignOut = async () => {
    try {
      dispatch(signOutUserStart());
      const res = await fetch('/api/auth/signout');
      const data = await res.json();
      if (!res.ok || data.success === false) {
        dispatch(signOutUserFailure(data.message || 'Log out failed.'));
        return;
      }
      dispatch(signOutUserSuccess());
      toast.success('Logged out');
      navigate('/');
    } catch (error) {
      dispatch(signOutUserFailure(error.message));
    }
  };

  const urlParams = new URLSearchParams(location.search);
  const activeType = urlParams.get('type');
  const isSavedView = urlParams.get('saved') === 'true';

  const navLinks = [
    { name: 'Home', path: '/', active: location.pathname === '/' },
    {
      name: 'Buy',
      path: '/search?type=sale',
      active: location.pathname === '/search' && activeType === 'sale',
    },
    {
      name: 'Rent',
      path: '/search?type=rent',
      active: location.pathname === '/search' && activeType === 'rent',
    },
    {
      name: 'All Properties',
      path: '/search',
      active: location.pathname === '/search' && !activeType && !isSavedView,
    },
    { name: 'About', path: '/about', active: location.pathname === '/about' },
  ];

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 w-full transition-all duration-200 border-b',
          isScrolled
            ? 'bg-background/90 backdrop-blur-md border-border shadow-sm'
            : 'bg-background border-border/70'
        )}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link to="/" className="flex items-center shrink-0">
            <span className="font-serif text-2xl tracking-[0.1em] uppercase font-medium text-foreground">
              Estate<span className="text-brand font-semibold">Vista</span>
            </span>
          </Link>

          {/* Center Nav */}
          <nav className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={cn(
                  'text-sm font-medium transition-colors',
                  link.active
                    ? 'text-foreground font-semibold'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="hidden md:flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setShowSearchModal(true)}
              className="h-9 w-9 rounded-full text-muted-foreground hover:text-foreground"
              aria-label="Search properties (Ctrl+K)"
              title="Search (Ctrl+K)"
            >
              <Search className="h-4 w-4" />
            </Button>

            {savedCount > 0 && (
              <Link to="/search?saved=true">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className={cn(
                    'h-9 rounded-full px-3 text-xs font-medium gap-1.5',
                    isSavedView ? 'bg-accent text-foreground' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
                  <span>{savedCount}</span>
                </Button>
              </Link>
            )}

            <ThemeToggle />

            <div className="h-5 w-px bg-border mx-1.5" />

            {currentUser ? (
              <div className="flex items-center gap-2.5">
                <Link to="/create-listing">
                  <Button size="sm" className="rounded-full px-4 h-9 text-xs font-semibold gap-1.5">
                    <Plus className="h-3.5 w-3.5" />
                    <span>List Property</span>
                  </Button>
                </Link>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full border border-border hover:border-foreground/30 transition-colors focus:outline-none"
                    >
                      <span className="text-xs font-medium max-w-[100px] truncate pl-1">
                        {currentUser.username}
                      </span>
                      <Avatar className="h-7 w-7 border border-border">
                        <AvatarImage src={currentUser.avatar} alt={currentUser.username} />
                        <AvatarFallback className="text-[10px] font-semibold bg-secondary text-foreground">
                          {currentUser.username?.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 rounded-xl mt-2 border-border shadow-lg">
                    <DropdownMenuLabel className="font-normal text-xs text-muted-foreground">
                      Logged in as
                      <span className="font-semibold text-foreground block truncate mt-0.5">
                        {currentUser.email}
                      </span>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => navigate('/profile')}
                      className="cursor-pointer text-xs py-2"
                    >
                      <User className="mr-2 h-4 w-4" />
                      <span>Profile & My Listings</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => navigate('/create-listing')}
                      className="cursor-pointer text-xs py-2"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      <span>List a Property</span>
                    </DropdownMenuItem>
                    {savedCount > 0 && (
                      <DropdownMenuItem
                        onClick={() => navigate('/search?saved=true')}
                        className="cursor-pointer text-xs py-2"
                      >
                        <Heart className="mr-2 h-4 w-4" />
                        <span>Saved Properties ({savedCount})</span>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleSignOut}
                      className="cursor-pointer text-xs py-2 text-destructive focus:text-destructive"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/sign-in">
                  <Button variant="ghost" size="sm" className="rounded-full px-3.5 h-9 text-xs font-medium">
                    Log in
                  </Button>
                </Link>
                <Link to="/create-listing">
                  <Button size="sm" className="rounded-full px-4 h-9 text-xs font-semibold gap-1.5">
                    <Plus className="h-3.5 w-3.5" />
                    <span>List Property</span>
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setShowSearchModal(true)}
              className="h-9 w-9 rounded-full"
              aria-label="Search properties"
            >
              <Search className="h-4 w-4" />
            </Button>
            <ThemeToggle />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="h-9 w-9 rounded-full"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-background px-5 py-5 space-y-4">
            <div className="flex flex-col space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={cn(
                    'text-sm font-medium py-1.5',
                    link.active ? 'text-foreground font-semibold' : 'text-muted-foreground'
                  )}
                >
                  {link.name}
                </Link>
              ))}
              {savedCount > 0 && (
                <Link
                  to="/search?saved=true"
                  className="text-sm font-medium py-1.5 text-foreground flex items-center gap-2"
                >
                  <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
                  <span>Saved ({savedCount})</span>
                </Link>
              )}
            </div>

            <div className="pt-4 border-t border-border">
              {currentUser ? (
                <div className="space-y-3">
                  <div className="text-xs text-muted-foreground">
                    Logged in as <span className="font-semibold text-foreground">{currentUser.username}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Link to="/profile">
                      <Button variant="outline" size="sm" className="w-full text-xs rounded-xl">
                        My Profile
                      </Button>
                    </Link>
                    <Link to="/create-listing">
                      <Button size="sm" className="w-full text-xs rounded-xl">
                        List Property
                      </Button>
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="text-xs text-destructive hover:underline block"
                  >
                    Log out
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/sign-in">
                    <Button variant="outline" size="sm" className="w-full text-xs rounded-xl">
                      Log in
                    </Button>
                  </Link>
                  <Link to="/sign-up">
                    <Button size="sm" className="w-full text-xs rounded-xl">
                      Create account
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Quick Search Modal */}
      {showSearchModal && (
        <div
          onClick={() => setShowSearchModal(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center pt-20 sm:pt-28 px-4 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-card border border-border rounded-2xl shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <span className="text-sm font-semibold text-foreground">Search Properties</span>
              <button
                type="button"
                onClick={() => setShowSearchModal(false)}
                className="text-muted-foreground hover:text-foreground p-1 rounded-md"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="flex items-center gap-3">
              <Search className="h-4 w-4 text-muted-foreground ml-1 shrink-0" />
              <input
                type="text"
                autoFocus
                placeholder="City, locality, or property name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none py-1.5"
              />
              <Button type="submit" size="sm" className="rounded-xl text-xs font-semibold px-4">
                Search
              </Button>
            </form>

            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>Popular:</span>
              {['Mumbai', 'Gurugram', 'Bengaluru', 'Goa', 'Penthouse', 'Villa'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    navigate(`/search?searchTerm=${encodeURIComponent(tag)}`);
                    setShowSearchModal(false);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-secondary hover:bg-accent text-foreground text-xs font-medium transition-colors"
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
