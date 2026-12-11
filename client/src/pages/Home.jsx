import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, ShieldCheck, Compass, Sparkles, Building2, CheckCircle2 } from 'lucide-react';
import ListingItem from '@/components/ListingItem';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const [offerListings, setOfferListings] = useState([]);
  const [saleListings, setSaleListings] = useState([]);
  const [rentListings, setRentListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search console state in hero
  const [heroSearch, setHeroSearch] = useState('');
  const [heroTab, setHeroTab] = useState('all');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchAllCollections = async () => {
      try {
        setLoading(true);
        // Fetch offer listings
        const resOffer = await fetch('/api/listing/get?offer=true&limit=4');
        const dataOffer = await resOffer.json();
        if (Array.isArray(dataOffer)) setOfferListings(dataOffer);

        // Fetch rent listings
        const resRent = await fetch('/api/listing/get?type=rent&limit=4');
        const dataRent = await resRent.json();
        if (Array.isArray(dataRent)) setRentListings(dataRent);

        // Fetch sale listings
        const resSale = await fetch('/api/listing/get?type=sale&limit=4');
        const dataSale = await resSale.json();
        if (Array.isArray(dataSale)) setSaleListings(dataSale);
      } catch (err) {
        console.error('Error loading collections:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllCollections();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroSearch.trim()) params.set('searchTerm', heroSearch.trim());
    if (heroTab !== 'all') params.set('type', heroTab);
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      {/* 1. CINEMATIC EDITORIAL HERO */}
      <section className="relative min-h-[78vh] flex items-center justify-center overflow-hidden bg-neutral-950 text-white">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=85"
            alt="Architectural Masterpiece"
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-neutral-950/70" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 py-20 text-center flex flex-col items-center">
          <span className="text-[11px] uppercase tracking-[0.28em] text-white/80 font-medium mb-3">
            The Private Architectural Collection
          </span>

          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-light tracking-tight text-white max-w-4xl leading-[1.08]">
            Exceptional Spaces. <br />
            <span className="italic font-light">Unrivaled Living.</span>
          </h1>

          <p className="mt-5 text-sm sm:text-base text-white/70 max-w-xl font-light tracking-wide leading-relaxed">
            Curated residences, coastal estates, and historic lofts selected for their architectural pedigree and enduring craftsmanship.
          </p>

          {/* Floating Search Console */}
          <div className="mt-10 w-full max-w-2xl bg-background/95 backdrop-blur-xl rounded-2xl p-3 text-foreground shadow-2xl border border-white/10">
            <div className="flex items-center gap-1 pb-2.5 mb-2.5 border-b border-border/60">
              {[
                { id: 'all', label: 'All Residences' },
                { id: 'sale', label: 'For Purchase' },
                { id: 'rent', label: 'For Lease' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHeroTab(tab.id)}
                  className={`px-3.5 py-1 rounded-lg text-xs uppercase tracking-wider font-semibold transition-colors ${
                    heroTab === tab.id
                      ? 'bg-foreground text-background'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row items-center gap-2">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search city, locality, project (e.g. Worli, Golf Course Rd, Koramangala)..."
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  className="w-full bg-transparent pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>

              <Button
                type="submit"
                className="w-full sm:w-auto rounded-xl px-6 py-2 text-xs uppercase tracking-widest font-semibold h-10 shadow-sm"
              >
                Discover
              </Button>
            </form>
          </div>

          {/* Subtle Trust Badges */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs text-white/70 tracking-wider uppercase font-medium">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-white/80" />
              <span>100% RERA Verified</span>
            </div>
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-white/80" />
              <span>Zero Brokerage Allotments</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-white/80" />
              <span>Private Client Concierge</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SPECIAL ACQUISITIONS & PRIVILEGED OFFERS */}
      {offerListings && offerListings.length > 0 && (
        <section className="py-16 sm:py-20 border-b border-border/70">
          <div className="max-w-7xl mx-auto px-6 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-4 border-b border-border/60 gap-4">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-accent font-semibold block mb-1">
                  Exclusive Privileges
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-light text-foreground">
                  Special Acquisitions & Curated Offers
                </h2>
                <p className="text-xs text-muted-foreground mt-1 max-w-xl">
                  Rare market opportunities featuring favored acquisition terms and private lease privileges.
                </p>
              </div>
              <Link
                to="/search?offer=true"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-semibold text-foreground hover:text-accent transition-colors shrink-0"
              >
                <span>Explore all offerings</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="aspect-[4/3] w-full rounded-xl" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {offerListings.map((listing) => (
                  <ListingItem key={listing._id} listing={listing} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 3. EDITORIAL NARRATIVE & CRAFT STATEMENT */}
      <section className="py-20 sm:py-24 border-b border-border/70 bg-card/60">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground font-semibold block">
                The Heritage
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light leading-[1.18] text-foreground">
                Living spaces shaped by light, materiality, and proportion.
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed font-light">
                We believe true luxury is never loud. It lives in the precision of joinery, the deliberate framing of natural views, and the calm of considered architecture. Every home on EstateVista is curated with this ethos.
              </p>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-foreground hover:text-accent transition-colors"
                >
                  <span>Read our philosophy</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 gap-4 sm:gap-6">
              <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-muted border border-border/60 shadow-sm">
                <img
                  src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"
                  alt="Modern Villa"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-muted mt-8 border border-border/60 shadow-sm">
                <img
                  src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80"
                  alt="Minimalist Interior"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PRIME RESIDENCES FOR LEASE */}
      {rentListings && rentListings.length > 0 && (
        <section className="py-16 sm:py-20 border-b border-border/70">
          <div className="max-w-7xl mx-auto px-6 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-4 border-b border-border/60 gap-4">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-accent font-semibold block mb-1">
                  Private Leases
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-light text-foreground">
                  Prime Residences for Lease
                </h2>
                <p className="text-xs text-muted-foreground mt-1 max-w-xl">
                  Refined city lofts, modernist retreats, and serviced penthouses available for discerning long-term residents.
                </p>
              </div>
              <Link
                to="/search?type=rent"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-semibold text-foreground hover:text-accent transition-colors shrink-0"
              >
                <span>View all rentals</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="aspect-[4/3] w-full rounded-xl" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {rentListings.map((listing) => (
                  <ListingItem key={listing._id} listing={listing} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 5. GENERATIONAL ESTATES FOR PURCHASE */}
      {saleListings && saleListings.length > 0 && (
        <section className="py-16 sm:py-20 border-b border-border/70">
          <div className="max-w-7xl mx-auto px-6 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-4 border-b border-border/60 gap-4">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-accent font-semibold block mb-1">
                  Acquisitions
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-light text-foreground">
                  Estates for Purchase
                </h2>
                <p className="text-xs text-muted-foreground mt-1 max-w-xl">
                  Signature residential properties, historic estates, and prime architectural commissions.
                </p>
              </div>
              <Link
                to="/search?type=sale"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-semibold text-foreground hover:text-accent transition-colors shrink-0"
              >
                <span>View all acquisitions</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="aspect-[4/3] w-full rounded-xl" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {saleListings.map((listing) => (
                  <ListingItem key={listing._id} listing={listing} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 6. BESPOKE PRIVATE CONCIERGE & ADVISORY */}
      <section className="py-20 sm:py-24 bg-card">
        <div className="max-w-5xl mx-auto px-6 sm:px-8 text-center space-y-6">
          <span className="text-[10px] uppercase tracking-[0.28em] text-accent font-semibold">
            Private Representation
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light text-foreground leading-tight">
            Representing the World's Most Refined Homes
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto font-light leading-relaxed">
            Whether seeking private representation to list an architectural masterpiece or acquiring a generational residence, our private client advisors operate with absolute discretion and market mastery.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/search">
              <Button className="rounded-xl px-8 py-6 text-xs uppercase tracking-widest font-semibold">
                Explore Full Collection
              </Button>
            </Link>
            <Link to="/about">
              <Button variant="outline" className="rounded-xl px-8 py-6 text-xs uppercase tracking-widest font-semibold">
                Our Advisory Practice
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
