import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search as SearchIcon, RotateCcw, Building, ShieldCheck, IndianRupee, SlidersHorizontal } from 'lucide-react';
import ListingItem from '../components/ListingItem';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';

export default function Search() {
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebardata, setSidebardata] = useState({
    searchTerm: '',
    type: 'all',
    bedrooms: 'all',
    budgetRange: 'all',
    parking: false,
    furnished: false,
    offer: false,
    sort: 'createdAt',
    order: 'desc',
  });

  const [loading, setLoading] = useState(false);
  const [listings, setListings] = useState([]);
  const [showMore, setShowMore] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const searchTermFromUrl = urlParams.get('searchTerm');
    const typeFromUrl = urlParams.get('type');
    const bedroomsFromUrl = urlParams.get('bedrooms');
    const budgetFromUrl = urlParams.get('budgetRange');
    const parkingFromUrl = urlParams.get('parking');
    const furnishedFromUrl = urlParams.get('furnished');
    const offerFromUrl = urlParams.get('offer');
    const sortFromUrl = urlParams.get('sort');
    const orderFromUrl = urlParams.get('order');

    if (
      searchTermFromUrl !== null ||
      typeFromUrl !== null ||
      bedroomsFromUrl !== null ||
      budgetFromUrl !== null ||
      parkingFromUrl !== null ||
      furnishedFromUrl !== null ||
      offerFromUrl !== null ||
      sortFromUrl !== null ||
      orderFromUrl !== null
    ) {
      setSidebardata({
        searchTerm: searchTermFromUrl || '',
        type: typeFromUrl || 'all',
        bedrooms: bedroomsFromUrl || 'all',
        budgetRange: budgetFromUrl || 'all',
        parking: parkingFromUrl === 'true',
        furnished: furnishedFromUrl === 'true',
        offer: offerFromUrl === 'true',
        sort: sortFromUrl || 'createdAt',
        order: orderFromUrl || 'desc',
      });
    }

    const fetchListings = async () => {
      setLoading(true);
      setShowMore(false);
      const searchQuery = urlParams.toString();
      const res = await fetch(`/api/listing/get?${searchQuery}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        if (data.length > 8) {
          setShowMore(true);
        } else {
          setShowMore(false);
        }
        setListings(data);
      } else {
        setListings([]);
      }
      setLoading(false);
    };

    fetchListings();
  }, [location.search]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const urlParams = new URLSearchParams();
    if (sidebardata.searchTerm) urlParams.set('searchTerm', sidebardata.searchTerm);
    if (sidebardata.type !== 'all') urlParams.set('type', sidebardata.type);
    if (sidebardata.bedrooms !== 'all') urlParams.set('bedrooms', sidebardata.bedrooms);
    if (sidebardata.parking) urlParams.set('parking', 'true');
    if (sidebardata.furnished) urlParams.set('furnished', 'true');
    if (sidebardata.offer) urlParams.set('offer', 'true');
    urlParams.set('sort', sidebardata.sort);
    urlParams.set('order', sidebardata.order);

    // 99acres Budget ranges conversion into minPrice & maxPrice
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

    const searchQuery = urlParams.toString();
    navigate(`/search?${searchQuery}`);
    setMobileFilterOpen(false);
  };

  const handleReset = () => {
    setSidebardata({
      searchTerm: '',
      type: 'all',
      bedrooms: 'all',
      budgetRange: 'all',
      parking: false,
      furnished: false,
      offer: false,
      sort: 'createdAt',
      order: 'desc',
    });
    navigate('/search');
  };

  const onShowMoreClick = async () => {
    const numberOfListings = listings.length;
    const startIndex = numberOfListings;
    const urlParams = new URLSearchParams(location.search);
    urlParams.set('startIndex', startIndex);
    const searchQuery = urlParams.toString();
    const res = await fetch(`/api/listing/get?${searchQuery}`);
    const data = await res.json();
    if (data.length < 9) {
      setShowMore(false);
    }
    setListings([...listings, ...data]);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-10">
      {/* Editorial Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-8 mb-8 border-b border-border/70 gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-[0.25em] text-accent font-semibold block mb-1">
            Indian & Global Portfolios
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal">
            The Residence Catalog
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Browse verified listings across Mumbai, Delhi NCR, Bangalore, Goa, and international architectural landmarks.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-muted-foreground font-medium">
            {listings.length} {listings.length === 1 ? 'Residence' : 'Residences'} Available
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="md:hidden text-xs uppercase tracking-wider flex items-center gap-1.5"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-10">
        {/* SIDEBAR FILTER (99acres Inspired Filters) */}
        <aside
          className={`w-full md:w-80 shrink-0 ${
            mobileFilterOpen ? 'block' : 'hidden md:block'
          }`}
        >
          <div className="p-6 rounded-2xl bg-card border border-border/80 space-y-6 sticky top-24 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <span className="text-xs uppercase tracking-[0.16em] font-semibold text-foreground">
                Refine Parameters
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Location or Keyword */}
              <div className="space-y-1.5">
                <Label htmlFor="searchTerm" className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  City, Locality, or Project
                </Label>
                <div className="relative">
                  <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    type="text"
                    id="searchTerm"
                    placeholder="e.g. Worli, Golf Course Rd, Koramangala..."
                    value={sidebardata.searchTerm}
                    onChange={(e) =>
                      setSidebardata({ ...sidebardata, searchTerm: e.target.value })
                    }
                    className="pl-9 rounded-xl h-10 text-xs bg-background"
                  />
                </div>
              </div>

              {/* Classification Segmented Control */}
              <div className="space-y-1.5">
                <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Contract Category
                </Label>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-muted/50 border border-border/60">
                  {['all', 'sale', 'rent'].map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setSidebardata({ ...sidebardata, type: t })}
                      className={`py-1 text-[11px] font-medium rounded-lg capitalize transition-all ${
                        sidebardata.type === t
                          ? 'bg-card text-foreground shadow-sm font-semibold'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {t === 'all' ? 'All' : t === 'sale' ? 'Purchase' : 'Lease'}
                    </button>
                  ))}
                </div>
              </div>

              {/* 99ACRES SIGNATURE BHK FILTER */}
              <div className="space-y-1.5">
                <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Bedroom Configuration (BHK)
                </Label>
                <div className="grid grid-cols-5 gap-1 text-[11px]">
                  {['all', '1', '2', '3', '4+'].map((bhk) => (
                    <button
                      key={bhk}
                      type="button"
                      onClick={() => setSidebardata({ ...sidebardata, bedrooms: bhk })}
                      className={`py-1.5 rounded-lg border text-center transition-all ${
                        sidebardata.bedrooms === bhk
                          ? 'border-foreground bg-foreground text-background font-semibold shadow-sm'
                          : 'border-border bg-card text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {bhk === 'all' ? 'All' : `${bhk} BHK`}
                    </button>
                  ))}
                </div>
              </div>

              {/* 99ACRES BUDGET RANGE IN RUPEES */}
              <div className="space-y-1.5">
                <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Budget (INR)
                </Label>
                <select
                  value={sidebardata.budgetRange}
                  onChange={(e) => setSidebardata({ ...sidebardata, budgetRange: e.target.value })}
                  className="w-full py-2 px-3 rounded-xl border border-input bg-background text-xs focus:outline-none"
                >
                  <option value="all">All Budgets (₹)</option>
                  <optgroup label="Purchase (Sale)">
                    <option value="under-1cr">Under ₹ 1.00 Cr</option>
                    <option value="1cr-5cr">₹ 1.00 Cr - ₹ 5.00 Cr</option>
                    <option value="5cr-25cr">₹ 5.00 Cr - ₹ 25.00 Cr</option>
                    <option value="25cr-plus">₹ 25.00 Cr and above</option>
                  </optgroup>
                  <optgroup label="Lease (Rent)">
                    <option value="rent-under-2l">Under ₹ 2.00 L / month</option>
                    <option value="rent-2l-plus">₹ 2.00 L / month and above</option>
                  </optgroup>
                </select>
              </div>

              {/* Special Offer */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/60">
                <div className="flex flex-col">
                  <span className="text-xs font-medium text-foreground">Special Acquisition</span>
                  <span className="text-[10px] text-muted-foreground">Privileged terms</span>
                </div>
                <Switch
                  checked={sidebardata.offer}
                  onCheckedChange={(checked) =>
                    setSidebardata({ ...sidebardata, offer: checked })
                  }
                />
              </div>

              {/* Amenities */}
              <div className="space-y-2.5 pt-1">
                <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Specifications
                </Label>
                <div className="space-y-2 text-xs">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <Checkbox
                      id="parking"
                      checked={sidebardata.parking}
                      onCheckedChange={(checked) =>
                        setSidebardata({ ...sidebardata, parking: !!checked })
                      }
                    />
                    <span>Allocated Covered Bay</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <Checkbox
                      id="furnished"
                      checked={sidebardata.furnished}
                      onCheckedChange={(checked) =>
                        setSidebardata({ ...sidebardata, furnished: !!checked })
                      }
                    />
                    <span>Designer Furnished</span>
                  </label>
                </div>
              </div>

              {/* Sort Order */}
              <div className="space-y-1.5 pt-1">
                <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Sort Order
                </Label>
                <select
                  value={`${sidebardata.sort}_${sidebardata.order}`}
                  onChange={(e) => {
                    const [sort, order] = e.target.value.split('_');
                    setSidebardata({ ...sidebardata, sort, order });
                  }}
                  className="w-full py-2 px-3 rounded-xl border border-input bg-background text-xs focus:outline-none"
                >
                  <option value="createdAt_desc">Latest Additions</option>
                  <option value="createdAt_asc">Historic Additions</option>
                  <option value="regularPrice_desc">Price: High to Low (₹)</option>
                  <option value="regularPrice_asc">Price: Low to High (₹)</option>
                </select>
              </div>

              <Button type="submit" className="w-full py-4 rounded-xl text-xs uppercase tracking-wider font-semibold">
                Apply Selection
              </Button>
            </form>
          </div>
        </aside>

        {/* RESULTS GRID */}
        <main className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="space-y-3">
                  <Skeleton className="h-56 w-full rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="py-24 text-center flex flex-col items-center justify-center p-8 rounded-2xl border border-dashed border-border/80">
              <Building className="h-10 w-10 text-muted-foreground/50 mb-3" />
              <h3 className="font-serif text-2xl font-light">No Residences Match Criteria</h3>
              <p className="text-xs text-muted-foreground max-w-sm mt-1 mb-5">
                Consider expanding your budget brackets or resetting your bedroom filters.
              </p>
              <Button variant="outline" size="sm" onClick={handleReset} className="rounded-xl text-xs uppercase tracking-wider">
                Reset Parameters
              </Button>
            </div>
          ) : (
            <div className="space-y-12">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {listings.map((listing) => (
                  <ListingItem key={listing._id} listing={listing} />
                ))}
              </div>

              {showMore && (
                <div className="flex justify-center pt-4">
                  <Button
                    variant="outline"
                    onClick={onShowMoreClick}
                    className="rounded-xl px-8 text-xs uppercase tracking-widest font-semibold"
                  >
                    Load Additional Residences
                  </Button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
