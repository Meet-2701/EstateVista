import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, MapPin } from 'lucide-react';
import ListingItem from '@/components/ListingItem';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

const POPULAR_CITIES = [
  'Mumbai',
  'Gurugram',
  'Bengaluru',
  'New Delhi',
  'Hyderabad',
  'Goa',
];

function SectionSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
      {[1, 2, 3].map((i) => (
        <div key={i} className="rounded-2xl border border-border bg-card overflow-hidden">
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <div className="p-5 space-y-3">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-3.5 w-2/3" />
            <Skeleton className="h-4 w-full mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const [offerListings, setOfferListings] = useState([]);
  const [saleListings, setSaleListings] = useState([]);
  const [rentListings, setRentListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [heroSearch, setHeroSearch] = useState('');
  const [heroTab, setHeroTab] = useState('all');

  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const fetchAllCollections = async () => {
      try {
        setLoading(true);
        const [resOffer, resSale, resRent] = await Promise.all([
          fetch('/api/listing/get?offer=true&limit=3'),
          fetch('/api/listing/get?type=sale&limit=6'),
          fetch('/api/listing/get?type=rent&limit=6'),
        ]);

        const [dataOffer, dataSale, dataRent] = await Promise.all([
          resOffer.json(),
          resSale.json(),
          resRent.json(),
        ]);

        if (!active) return;
        const offers = Array.isArray(dataOffer) ? dataOffer : [];
        const offerIds = new Set(offers.map((item) => item._id));

        const uniqueSales = Array.isArray(dataSale)
          ? dataSale.filter((item) => !offerIds.has(item._id)).slice(0, 3)
          : [];
        const uniqueRents = Array.isArray(dataRent)
          ? dataRent.filter((item) => !offerIds.has(item._id)).slice(0, 3)
          : [];

        setOfferListings(offers);
        setSaleListings(uniqueSales.length > 0 ? uniqueSales : (Array.isArray(dataSale) ? dataSale.slice(0, 3) : []));
        setRentListings(uniqueRents.length > 0 ? uniqueRents : (Array.isArray(dataRent) ? dataRent.slice(0, 3) : []));
      } catch (err) {
        console.error('Error loading properties:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchAllCollections();
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroSearch.trim()) params.set('searchTerm', heroSearch.trim());
    if (heroTab !== 'all') params.set('type', heroTab);
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="flex flex-col bg-background text-foreground">
      {/* Hero */}
      <section className="relative h-[540px] sm:h-[600px] flex items-center justify-center overflow-hidden bg-neutral-950 text-white">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85"
            alt="Contemporary glass villa at twilight"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/45 to-black/75" />
        </div>

        <div className="relative z-10 w-full max-w-4xl mx-auto px-5 sm:px-8 text-center flex flex-col items-center">
          <h1 className="font-serif text-4xl sm:text-6xl font-normal tracking-tight text-white leading-[1.08]">
            Spaces designed for <br className="hidden sm:inline" />
            <span className="italic font-light">modern living.</span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-white/85 max-w-lg leading-relaxed">
            Browse verified apartments, villas, and signature homes for sale and rent across top cities.
          </p>

          {/* Search Card */}
          <div className="mt-8 w-full max-w-2xl bg-card text-foreground rounded-2xl p-2.5 sm:p-3 shadow-2xl border border-border/50">
            <div className="flex items-center gap-1 pb-2.5 mb-2.5 border-b border-border/70 px-1">
              {[
                { id: 'all', label: 'All' },
                { id: 'sale', label: 'Buy' },
                { id: 'rent', label: 'Rent' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHeroTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    heroTab === tab.id
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleHeroSearch}
              className="flex flex-col sm:flex-row items-center gap-2"
            >
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search city, locality, or property name..."
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  className="w-full bg-transparent pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>

              <Button
                type="submit"
                className="w-full sm:w-auto rounded-xl px-6 h-10 text-xs font-semibold"
              >
                Search
              </Button>
            </form>
          </div>
        </div>
      </section>

      {/* Quick Location Strip */}
      <section className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex items-center gap-2.5 overflow-x-auto scrollbar-hide">
          <span className="text-xs font-medium text-muted-foreground shrink-0 flex items-center gap-1.5 mr-1">
            <MapPin className="h-3.5 w-3.5 text-brand" />
            <span>Explore cities:</span>
          </span>
          {POPULAR_CITIES.map((city) => (
            <Link
              key={city}
              to={`/search?searchTerm=${encodeURIComponent(city)}`}
              className="px-3.5 py-1.5 rounded-full border border-border bg-background hover:bg-accent text-xs font-medium text-foreground transition-colors shrink-0"
            >
              {city}
            </Link>
          ))}
          <Link
            to="/search"
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-brand hover:underline shrink-0 ml-auto"
          >
            View all →
          </Link>
        </div>
      </section>

      {/* Featured Offers */}
      {(loading || offerListings.length > 0) && (
        <section className="py-16 sm:py-20 border-b border-border/70">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-9 gap-3">
              <div>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal text-foreground">
                  Featured Offers
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Homes currently listed below their initial asking price.
                </p>
              </div>
              <Link
                to="/search?offer=true"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-brand transition-colors shrink-0"
              >
                <span>View all offers</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {loading ? (
              <SectionSkeleton />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {offerListings.map((listing) => (
                  <ListingItem key={listing._id} listing={listing} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Properties for Sale */}
      {(loading || saleListings.length > 0) && (
        <section className="py-16 sm:py-20 border-b border-border/70">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-9 gap-3">
              <div>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal text-foreground">
                  Homes for Sale
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Apartments, independent villas, and heritage residences available to buy.
                </p>
              </div>
              <Link
                to="/search?type=sale"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-brand transition-colors shrink-0"
              >
                <span>Browse all for sale</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {loading ? (
              <SectionSkeleton />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {saleListings.map((listing) => (
                  <ListingItem key={listing._id} listing={listing} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Homes for Rent */}
      {(loading || rentListings.length > 0) && (
        <section className="py-16 sm:py-20 border-b border-border/70">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-9 gap-3">
              <div>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal text-foreground">
                  Homes for Rent
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Move-in-ready apartments, duplexes, and retreats available on monthly lease.
                </p>
              </div>
              <Link
                to="/search?type=rent"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-brand transition-colors shrink-0"
              >
                <span>Browse all rentals</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {loading ? (
              <SectionSkeleton />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {rentListings.map((listing) => (
                  <ListingItem key={listing._id} listing={listing} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Owner CTA Split */}
      <section className="py-16 sm:py-20 bg-card/60">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <h2 className="font-serif text-3xl sm:text-4xl font-normal leading-tight text-foreground">
                Have a property to sell or lease?
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                Publish your home in minutes with clear pricing, floor dimensions, and direct inquiries from verified buyers and tenants.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link to="/create-listing">
                  <Button className="rounded-xl px-6 h-11 text-xs font-semibold">
                    List Your Property
                  </Button>
                </Link>
                <Link to="/search">
                  <Button variant="outline" className="rounded-xl px-6 h-11 text-xs font-semibold">
                    Explore All Listings
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 gap-4 sm:gap-5">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-muted border border-border">
                <img
                  src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=80"
                  alt="Modern villa with swimming pool"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-muted border border-border">
                <img
                  src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80"
                  alt="Sunlit modern interior living space"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
