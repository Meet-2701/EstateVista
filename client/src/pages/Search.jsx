import { useEffect, useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Search as SearchIcon,
  RotateCcw,
  Building,
  SlidersHorizontal,
  Heart,
  IndianRupee,
  ArrowUpDown,
} from 'lucide-react';
import ListingItem from '../components/ListingItem';
import { useSavedListings } from '@/lib/savedListings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const DEFAULT_FILTERS = {
  searchTerm: '',
  type: 'all',
  bedrooms: 'all',
  budgetRange: 'all',
  parking: false,
  furnished: false,
  offer: false,
  savedOnly: false,
  sort: 'createdAt',
  order: 'desc',
};

export default function Search() {
  const navigate = useNavigate();
  const location = useLocation();
  const { savedIds } = useSavedListings();

  const [sidebardata, setSidebardata] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(false);
  const [listings, setListings] = useState([]);
  const [showMore, setShowMore] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const savedOnly = urlParams.get('saved') === 'true';

    setSidebardata({
      searchTerm: urlParams.get('searchTerm') || '',
      type: urlParams.get('type') || 'all',
      bedrooms: urlParams.get('bedrooms') || 'all',
      budgetRange: urlParams.get('budgetRange') || 'all',
      parking: urlParams.get('parking') === 'true',
      furnished: urlParams.get('furnished') === 'true',
      offer: urlParams.get('offer') === 'true',
      savedOnly,
      sort: urlParams.get('sort') || 'createdAt',
      order: urlParams.get('order') || 'desc',
    });

    let active = true;
    const fetchListings = async () => {
      try {
        setLoading(true);
        setShowMore(false);
        const apiParams = new URLSearchParams(location.search);
        apiParams.delete('saved');
        if (savedOnly) {
          apiParams.set('limit', '50');
        }
        const res = await fetch(`/api/listing/get?${apiParams.toString()}`);
        const data = await res.json();
        if (!active) return;
        if (Array.isArray(data)) {
          setShowMore(!savedOnly && data.length > 8);
          setListings(data);
        } else {
          setListings([]);
        }
      } catch {
        if (active) setListings([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchListings();
    return () => {
      active = false;
    };
  }, [location.search]);

  const visibleListings = useMemo(() => {
    if (!sidebardata.savedOnly) return listings;
    return listings.filter((item) => savedIds.includes(item._id));
  }, [listings, sidebardata.savedOnly, savedIds]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const urlParams = new URLSearchParams();
    if (sidebardata.searchTerm.trim()) {
      urlParams.set('searchTerm', sidebardata.searchTerm.trim());
    }
    if (sidebardata.type !== 'all') urlParams.set('type', sidebardata.type);
    if (sidebardata.bedrooms !== 'all') urlParams.set('bedrooms', sidebardata.bedrooms);
    if (sidebardata.parking) urlParams.set('parking', 'true');
    if (sidebardata.furnished) urlParams.set('furnished', 'true');
    if (sidebardata.offer) urlParams.set('offer', 'true');
    if (sidebardata.savedOnly) urlParams.set('saved', 'true');
    urlParams.set('sort', sidebardata.sort);
    urlParams.set('order', sidebardata.order);

    if (sidebardata.budgetRange && sidebardata.budgetRange !== 'all') {
      urlParams.set('budgetRange', sidebardata.budgetRange);
      if (sidebardata.budgetRange === 'under-1cr') {
        urlParams.set('maxPrice', '10000000');
      } else if (sidebardata.budgetRange === '1cr-5cr') {
        urlParams.set('minPrice', '10000000');
        urlParams.set('maxPrice', '50000000');
      } else if (sidebardata.budgetRange === '5cr-25cr') {
        urlParams.set('minPrice', '50000000');
        urlParams.set('maxPrice', '250000000');
      } else if (sidebardata.budgetRange === '25cr-plus') {
        urlParams.set('minPrice', '250000000');
      } else if (sidebardata.budgetRange === 'rent-under-2l') {
        urlParams.set('maxPrice', '200000');
      } else if (sidebardata.budgetRange === 'rent-2l-plus') {
        urlParams.set('minPrice', '200000');
      }
    }

    navigate(`/search?${urlParams.toString()}`);
    setMobileFilterOpen(false);
  };

  const handleReset = () => {
    setSidebardata(DEFAULT_FILTERS);
    navigate('/search');
  };

  const onShowMoreClick = async () => {
    const startIndex = listings.length;
    const urlParams = new URLSearchParams(location.search);
    urlParams.set('startIndex', startIndex);
    const res = await fetch(`/api/listing/get?${urlParams.toString()}`);
    const data = await res.json();
    if (Array.isArray(data)) {
      if (data.length < 9) {
        setShowMore(false);
      }
      setListings((prev) => [...prev, ...data]);
    }
  };

  const pageTitle = sidebardata.savedOnly
    ? 'Saved Properties'
    : sidebardata.type === 'sale'
      ? 'Homes for Sale'
      : sidebardata.type === 'rent'
        ? 'Homes for Rent'
        : 'Browse Properties';

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-6 mb-8 border-b border-border gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-foreground">
            {pageTitle}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {sidebardata.savedOnly
              ? 'Your shortlisted properties saved on this device.'
              : 'Filter verified homes by location, budget, bedrooms, and amenities.'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-muted-foreground">
            Showing {visibleListings.length}{' '}
            {visibleListings.length === 1 ? 'property' : 'properties'}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="lg:hidden text-xs font-medium flex items-center gap-1.5 rounded-xl"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside
          className={`w-full lg:w-72 shrink-0 ${
            mobileFilterOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="p-5 rounded-2xl bg-card border border-border space-y-5 sticky top-24">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <span className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Filters
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Keyword */}
              <div className="space-y-1.5">
                <Label htmlFor="searchTerm" className="text-xs font-medium text-foreground">
                  Location or keyword
                </Label>
                <div className="relative">
                  <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    type="text"
                    id="searchTerm"
                    placeholder="City, locality, or title..."
                    value={sidebardata.searchTerm}
                    onChange={(e) =>
                      setSidebardata({ ...sidebardata, searchTerm: e.target.value })
                    }
                    className="pl-9 rounded-xl h-10 text-xs bg-background"
                  />
                </div>
              </div>

              {/* Listing Type */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-foreground">Listing type</Label>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-muted border border-border/60">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'sale', label: 'Buy' },
                    { id: 'rent', label: 'Rent' },
                  ].map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setSidebardata({ ...sidebardata, type: t.id })}
                      className={`py-1.5 text-xs font-medium rounded-lg transition-all ${
                        sidebardata.type === t.id
                          ? 'bg-card text-foreground shadow-sm font-semibold'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bedrooms */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-foreground">Bedrooms</Label>
                <div className="grid grid-cols-5 gap-1.5 text-xs">
                  {['all', '1', '2', '3', '4+'].map((bhk) => (
                    <button
                      key={bhk}
                      type="button"
                      onClick={() => setSidebardata({ ...sidebardata, bedrooms: bhk })}
                      className={`py-1.5 rounded-lg border text-center transition-colors ${
                        sidebardata.bedrooms === bhk
                          ? 'border-primary bg-primary text-primary-foreground font-semibold'
                          : 'border-border bg-background text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {bhk === 'all' ? 'Any' : bhk}
                    </button>
                  ))}
                </div>
              </div>

              {/* Budget */}
              <div className="space-y-1.5">
                <Label htmlFor="budgetRange" className="text-xs font-medium text-foreground">
                  Budget (₹)
                </Label>
                <Select
                  value={sidebardata.budgetRange}
                  onValueChange={(value) =>
                    setSidebardata({ ...sidebardata, budgetRange: value })
                  }
                >
                  <SelectTrigger id="budgetRange" className="w-full">
                    <div className="flex items-center gap-2 min-w-0 truncate">
                      <IndianRupee className="h-3.5 w-3.5 text-brand shrink-0" />
                      <SelectValue placeholder="Any Budget" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Budget</SelectItem>
                    <SelectSeparator />
                    <SelectGroup>
                      <SelectLabel>Buy (Sale)</SelectLabel>
                      <SelectItem value="under-1cr">Under ₹1 Cr</SelectItem>
                      <SelectItem value="1cr-5cr">₹1 Cr – ₹5 Cr</SelectItem>
                      <SelectItem value="5cr-25cr">₹5 Cr – ₹25 Cr</SelectItem>
                      <SelectItem value="25cr-plus">₹25 Cr & above</SelectItem>
                    </SelectGroup>
                    <SelectSeparator />
                    <SelectGroup>
                      <SelectLabel>Rent (Monthly)</SelectLabel>
                      <SelectItem value="rent-under-2l">Under ₹2 L / month</SelectItem>
                      <SelectItem value="rent-2l-plus">₹2 L / month & above</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              {/* Toggles */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between py-1">
                  <span className="text-xs font-medium text-foreground">Special Offers Only</span>
                  <Switch
                    checked={sidebardata.offer}
                    onCheckedChange={(checked) =>
                      setSidebardata({ ...sidebardata, offer: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between py-1">
                  <span className="text-xs font-medium text-foreground flex items-center gap-1.5">
                    <Heart className="h-3.5 w-3.5 text-rose-500" />
                    <span>Saved Only</span>
                  </span>
                  <Switch
                    checked={sidebardata.savedOnly}
                    onCheckedChange={(checked) =>
                      setSidebardata({ ...sidebardata, savedOnly: checked })
                    }
                  />
                </div>
              </div>

              {/* Amenities */}
              <div className="space-y-2.5 pt-2 border-t border-border">
                <Label className="text-xs font-medium text-foreground">Amenities</Label>
                <div className="space-y-2 text-xs">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <Checkbox
                      id="parking"
                      checked={sidebardata.parking}
                      onCheckedChange={(checked) =>
                        setSidebardata({ ...sidebardata, parking: !!checked })
                      }
                    />
                    <span>Covered Parking</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <Checkbox
                      id="furnished"
                      checked={sidebardata.furnished}
                      onCheckedChange={(checked) =>
                        setSidebardata({ ...sidebardata, furnished: !!checked })
                      }
                    />
                    <span>Furnished</span>
                  </label>
                </div>
              </div>

              {/* Sort */}
              <div className="space-y-1.5 pt-2 border-t border-border">
                <Label htmlFor="sortOrder" className="text-xs font-medium text-foreground">
                  Sort by
                </Label>
                <Select
                  value={`${sidebardata.sort}_${sidebardata.order}`}
                  onValueChange={(value) => {
                    const [sort, order] = value.split('_');
                    setSidebardata({ ...sidebardata, sort, order });
                  }}
                >
                  <SelectTrigger id="sortOrder" className="w-full">
                    <div className="flex items-center gap-2 min-w-0 truncate">
                      <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <SelectValue placeholder="Newest First" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="createdAt_desc">Newest First</SelectItem>
                    <SelectItem value="createdAt_asc">Oldest First</SelectItem>
                    <SelectItem value="regularPrice_desc">Price: High to Low</SelectItem>
                    <SelectItem value="regularPrice_asc">Price: Low to High</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" className="w-full h-10 rounded-xl text-xs font-semibold">
                Apply Filters
              </Button>
            </form>
          </div>
        </aside>

        {/* Results Grid (Generous 2-column layout beside sidebar) */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="rounded-2xl border border-border bg-card overflow-hidden"
                >
                  <Skeleton className="aspect-[16/10] w-full rounded-none" />
                  <div className="p-5 space-y-3">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : visibleListings.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center justify-center p-8 rounded-2xl border border-dashed border-border bg-card/50">
              <Building className="h-10 w-10 text-muted-foreground/50 mb-3" />
              <h2 className="font-serif text-2xl font-normal text-foreground">
                {sidebardata.savedOnly ? 'No saved properties yet' : 'No matching properties'}
              </h2>
              <p className="text-sm text-muted-foreground max-w-sm mt-1.5 mb-5">
                {sidebardata.savedOnly
                  ? 'Tap the heart icon on any listing to save it here for quick comparison.'
                  : 'Try broadening your budget range or clearing one of your active filters.'}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="rounded-xl text-xs font-medium"
              >
                Clear All Filters
              </Button>
            </div>
          ) : (
            <div className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {visibleListings.map((listing) => (
                  <ListingItem key={listing._id} listing={listing} />
                ))}
              </div>

              {showMore && (
                <div className="flex justify-center pt-2">
                  <Button
                    variant="outline"
                    onClick={onShowMoreClick}
                    className="rounded-xl px-7 h-10 text-xs font-semibold"
                  >
                    Load More Properties
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
