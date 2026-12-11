import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  Share2,
  Heart,
  MapPin,
  BedDouble,
  Bath,
  Car,
  Armchair,
  ShieldCheck,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Wifi,
  Wind,
  Check,
  Building,
  Calendar,
  Clock,
  Compass,
  FileCheck2,
  Layers,
  PhoneCall
} from 'lucide-react';
import Contact from '../components/Contact';
import { MortgageCalculator } from '../components/MortgageCalculator';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatPrice, calculateEMI, formatPricePerSqft, getBHK } from '@/lib/utils';
import { toast } from 'sonner';

export default function Listing() {
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [contactMode, setContactMode] = useState('visit'); // 'visit' | 'inquire'

  // 99acres Site visit booking state
  const [visitDate, setVisitDate] = useState('Tomorrow');
  const [visitSlot, setVisitSlot] = useState('11:00 AM - 01:00 PM');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [visitBooked, setVisitBooked] = useState(false);

  const params = useParams();
  const { currentUser } = useSelector((state) => state.user);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/listing/get/${params.listingId}`);
        const data = await res.json();
        if (data.success === false) {
          setError(true);
          setLoading(false);
          return;
        }
        setListing(data);
        setLoading(false);
      } catch (err) {
        setError(true);
        setLoading(false);
      }
    };
    fetchListing();
  }, [params.listingId]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    toast.success('Residence link copied to clipboard');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleBookVisit = (e) => {
    e.preventDefault();
    setVisitBooked(true);
    toast.success(`Site visit requested for ${visitDate} (${visitSlot})!`, {
      description: 'Our senior relationship manager will call you shortly to confirm gate pass access.',
    });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-10 space-y-8">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="aspect-[21/9] w-full rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-40 w-full rounded-xl" />
          </div>
          <div className="lg:col-span-5">
            <Skeleton className="h-80 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
        <Building className="h-12 w-12 text-muted-foreground/40 mb-3" />
        <h2 className="text-2xl font-serif font-light text-foreground">Residence Not Found</h2>
        <p className="text-xs text-muted-foreground mt-1 mb-6">
          The property you are looking for may have concluded its representation or been delisted.
        </p>
        <Link to="/search">
          <Button variant="outline" className="rounded-xl text-xs uppercase tracking-wider font-semibold">
            Return to Collection
          </Button>
        </Link>
      </div>
    );
  }

  const isRent = listing.type === 'rent';
  const effectivePrice = listing.offer ? listing.discountPrice : listing.regularPrice;
  const images = listing.imageUrls && listing.imageUrls.length > 0
    ? listing.imageUrls
    : ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'];

  // 99acres Derived Attributes
  const superArea = listing.area || (listing.bedrooms === 1 ? 950 : listing.bedrooms === 2 ? 1650 : listing.bedrooms === 3 ? 2450 : 4200);
  const carpetArea = Math.round(superArea * 0.78);
  const pricePerSqft = formatPricePerSqft(effectivePrice, superArea);
  const bhkLabel = getBHK(listing.bedrooms);
  const emiData = !isRent ? calculateEMI(effectivePrice) : null;
  const stampDuty = !isRent ? Math.round(effectivePrice * 0.06) : null;

  const prevImage = () => {
    setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const nextImage = () => {
    setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      {/* 1. TOP NAVIGATION & ACTIONS */}
      <div className="max-w-7xl mx-auto px-6 sm:px-8 pt-8 pb-5 flex items-center justify-between">
        <Link
          to="/search"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Collection</span>
        </Link>

        <div className="flex items-center gap-3 text-xs font-semibold">
          <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border/70 hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{copied ? 'Copied' : 'Share'}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsSaved(!isSaved)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border/70 hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
          >
            <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>

      {/* 2. GRAND ARCHITECTURAL STAGE GALLERY */}
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full rounded-2xl overflow-hidden bg-muted border border-border/70 group shadow-md">
          <img
            src={images[activeImageIndex]}
            alt={`${listing.name} view ${activeImageIndex + 1}`}
            className="w-full h-full object-cover transition-all duration-500 ease-out"
          />

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevImage}
                aria-label="Previous photograph"
                className="absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background/80 hover:bg-background text-foreground backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={nextImage}
                aria-label="Next photograph"
                className="absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background/80 hover:bg-background text-foreground backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              <div className="absolute bottom-4 right-4 bg-background/90 backdrop-blur-md text-foreground text-[11px] font-medium tracking-widest px-3 py-1.5 rounded-md border border-border/60">
                {activeImageIndex + 1} / {images.length}
              </div>
            </>
          )}
        </div>

        {/* Thumbnail Strip */}
        {images.length > 1 && (
          <div className="flex items-center gap-3 mt-4 overflow-x-auto pb-2 scrollbar-none">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImageIndex(idx)}
                className={`relative aspect-[4/3] w-24 sm:w-28 shrink-0 rounded-xl overflow-hidden border transition-all ${
                  activeImageIndex === idx
                    ? 'ring-2 ring-foreground border-transparent opacity-100'
                    : 'border-border/60 opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3. MAIN SPLIT CONTENT */}
      <div className="max-w-7xl mx-auto px-6 sm:px-8 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column (7 cols): Architecture narrative, Specs, Calculator */}
          <div className="lg:col-span-7 space-y-10">
            {/* Title & Classification */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-[10px] uppercase tracking-[0.2em] font-semibold px-2.5 py-1 rounded bg-muted text-foreground border border-border/60">
                  {bhkLabel} · {isRent ? 'Prime Lease' : 'Signature Acquisition'}
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] font-semibold px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3" />
                  RERA Registered
                </span>
                {listing.offer && (
                  <span className="text-[10px] uppercase tracking-[0.2em] font-semibold px-2.5 py-1 rounded bg-accent text-accent-foreground">
                    Privileged Offer
                  </span>
                )}
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light tracking-tight text-foreground leading-[1.12]">
                {listing.name}
              </h1>

              <div className="flex items-center gap-2 mt-3 text-xs sm:text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 text-accent shrink-0" />
                <span className="font-light">{listing.address}</span>
              </div>
            </div>

            {/* 99ACRES KEY PROPERTY HIGHLIGHTS BAR */}
            <div className="p-5 rounded-2xl bg-card border border-border/80 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border/60">
                <span className="text-[11px] uppercase tracking-[0.2em] text-accent font-semibold">
                  Property Highlights & Dimensions
                </span>
                <span className="text-xs text-muted-foreground font-medium">
                  Rate: {pricePerSqft}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[11px]">Super Built-up Area</span>
                  <span className="font-semibold text-foreground text-sm font-display">
                    {superArea.toLocaleString('en-IN')} sq.ft
                  </span>
                  <span className="text-[10px] text-muted-foreground block">
                    (Carpet: ~{carpetArea.toLocaleString('en-IN')} sq.ft)
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[11px]">Possession Status</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400 text-sm">
                    {listing.possession || 'Ready to Move'}
                  </span>
                  <span className="text-[10px] text-muted-foreground block">Immediate handover</span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[11px]">Orientation / Facing</span>
                  <span className="font-semibold text-foreground text-sm">
                    {listing.facing || 'East Facing'}
                  </span>
                  <span className="text-[10px] text-muted-foreground block">Vastu Compliant</span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[11px]">Floor Level</span>
                  <span className="font-semibold text-foreground text-sm">
                    {listing.floor || 'Higher Floor'}
                  </span>
                  <span className="text-[10px] text-muted-foreground block">Panoramic Views</span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[11px]">RERA Regulatory ID</span>
                  <span className="font-semibold text-foreground text-sm font-mono truncate block">
                    {listing.reraId || 'P51900008321'}
                  </span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block">Verified Certificate</span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[11px]">Car Parking</span>
                  <span className="font-semibold text-foreground text-sm">
                    {listing.parking ? 'Allocated Covered Bay' : 'Street Bay'}
                  </span>
                  <span className="text-[10px] text-muted-foreground block">Basement access</span>
                </div>
              </div>
            </div>

            {/* Architectural Specifications Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-xl bg-card border border-border/80">
                <BedDouble className="h-5 w-5 text-muted-foreground mb-2" />
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground block font-medium">Bedrooms</span>
                <span className="text-sm font-semibold text-foreground font-display">{listing.bedrooms} Bedroom Suites</span>
              </div>

              <div className="p-4 rounded-xl bg-card border border-border/80">
                <Bath className="h-5 w-5 text-muted-foreground mb-2" />
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground block font-medium">Bathrooms</span>
                <span className="text-sm font-semibold text-foreground font-display">{listing.bathrooms} Baths</span>
              </div>

              <div className="p-4 rounded-xl bg-card border border-border/80">
                <Car className="h-5 w-5 text-muted-foreground mb-2" />
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground block font-medium">Parking Bay</span>
                <span className="text-sm font-semibold text-foreground font-display">
                  {listing.parking ? 'Covered Bay' : 'Street'}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-card border border-border/80">
                <Armchair className="h-5 w-5 text-muted-foreground mb-2" />
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground block font-medium">Furnishing</span>
                <span className="text-sm font-semibold text-foreground font-display">
                  {listing.furnished ? 'Designer Furnished' : 'Bare Shell'}
                </span>
              </div>
            </div>

            {/* The Architectural Narrative */}
            <div className="space-y-4 pt-6 border-t border-border/70">
              <span className="text-[10px] uppercase tracking-[0.25em] text-accent font-semibold block">
                The Residence
              </span>
              <h2 className="font-serif text-2xl font-light text-foreground">
                Design & Architectural Detailing
              </h2>
              <div className="text-sm sm:text-base text-muted-foreground leading-relaxed whitespace-pre-line font-light">
                {listing.description}
              </div>
            </div>

            {/* Curated Inclusions & Amenities */}
            <div className="space-y-4 pt-6 border-t border-border/70">
              <h3 className="font-serif text-xl font-light text-foreground">
                Inclusions & Craftsmanship
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-foreground">
                <div className="flex items-center gap-2.5 p-3 rounded-lg bg-card border border-border/60">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Custom Italian marble flooring & joinery</span>
                </div>
                <div className="flex items-center gap-2.5 p-3 rounded-lg bg-card border border-border/60">
                  <Wifi className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Integrated high-speed smart infrastructure</span>
                </div>
                <div className="flex items-center gap-2.5 p-3 rounded-lg bg-card border border-border/60">
                  <Wind className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>VRV / Multi-zone air conditioning</span>
                </div>
                <div className="flex items-center gap-2.5 p-3 rounded-lg bg-card border border-border/60">
                  <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>24/7 Gated security & CCTV surveillance</span>
                </div>
              </div>
            </div>

            {/* Financial & Mortgage Modeling */}
            <div className="pt-6 border-t border-border/70">
              <MortgageCalculator price={effectivePrice} />
            </div>
          </div>

          {/* Right Column (5 cols): 99acres-Style Sticky Representation & Site Visit Console */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 p-7 rounded-2xl bg-card border border-border/80 shadow-xl space-y-6">
              {/* Valuation & Price Header */}
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground font-semibold block mb-1">
                  {isRent ? 'Monthly Lease Rate' : 'Acquisition Valuation'}
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-3xl sm:text-4xl font-light text-foreground tracking-tight">
                    {formatPrice(effectivePrice)}
                  </span>
                  {isRent ? (
                    <span className="text-xs text-muted-foreground font-normal">/ month</span>
                  ) : (
                    <span className="text-xs text-muted-foreground font-normal font-sans">
                      ({pricePerSqft})
                    </span>
                  )}
                </div>

                {listing.offer && (
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <span className="text-muted-foreground line-through">
                      {formatPrice(listing.regularPrice)}
                    </span>
                    <span className="text-emerald-500 font-medium">
                      Advantage of {formatPrice(listing.regularPrice - listing.discountPrice)}
                    </span>
                  </div>
                )}

                {/* 99acres Quick Price Breakup for Sale */}
                {!isRent && (
                  <div className="mt-4 pt-3 border-t border-border/50 text-xs text-muted-foreground space-y-1.5">
                    <div className="flex justify-between">
                      <span>Base Selling Price</span>
                      <span className="font-medium text-foreground">{formatPrice(effectivePrice, { compact: false })}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Est. Stamp Duty & Govt Reg. (~6%)</span>
                      <span className="font-medium text-foreground">{formatPrice(stampDuty)}</span>
                    </div>
                    {emiData && (
                      <div className="flex justify-between text-accent font-semibold pt-1">
                        <span>Est. Monthly EMI (8.5% p.a.)</span>
                        <span>{emiData.formattedEMI}/mo</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 99acres Action Switcher Tabs: 'Schedule Visit' vs 'Contact Landlord' */}
              <div className="grid grid-cols-2 p-1 bg-muted rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setContactMode('visit')}
                  className={`py-2 rounded-lg transition-all ${
                    contactMode === 'visit'
                      ? 'bg-card text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Schedule Site Visit
                </button>
                <button
                  type="button"
                  onClick={() => setContactMode('inquire')}
                  className={`py-2 rounded-lg transition-all ${
                    contactMode === 'inquire'
                      ? 'bg-card text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Inquire / Contact Host
                </button>
              </div>

              {/* Action Handlers */}
              {currentUser && listing.userRef === currentUser._id ? (
                <div className="space-y-3">
                  <p className="text-xs text-center text-muted-foreground">
                    You hold representation of this listing.
                  </p>
                  <Link to={`/update-listing/${listing._id}`} className="block">
                    <Button variant="outline" className="w-full rounded-xl py-6 text-xs uppercase tracking-wider font-semibold">
                      Modify Listing Inscription
                    </Button>
                  </Link>
                </div>
              ) : contactMode === 'visit' ? (
                /* 99ACRES SCHEDULE A SITE VISIT FEATURE */
                <form onSubmit={handleBookVisit} className="space-y-4">
                  <div className="p-4 rounded-xl bg-muted/40 border border-border/60 space-y-3 text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-foreground">
                      <Calendar className="h-4 w-4 text-accent" />
                      <span>Select Preferred Day</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {['Today', 'Tomorrow', 'This Weekend'].map((day) => (
                        <button
                          key={day}
                          type="button"
                          onClick={() => setVisitDate(day)}
                          className={`py-2 rounded-lg border text-center transition-all ${
                            visitDate === day
                              ? 'border-foreground bg-foreground text-background font-semibold shadow-sm'
                              : 'border-border bg-card text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {day}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5 font-semibold text-foreground pt-1">
                      <Clock className="h-4 w-4 text-accent" />
                      <span>Preferred Time Window</span>
                    </div>
                    <div className="space-y-1.5">
                      {[
                        '10:00 AM - 01:00 PM (Morning)',
                        '02:00 PM - 05:00 PM (Afternoon)',
                        '05:00 PM - 07:30 PM (Evening)',
                      ].map((slot) => (
                        <label
                          key={slot}
                          onClick={() => setVisitSlot(slot)}
                          className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-all ${
                            visitSlot === slot
                              ? 'border-accent bg-accent/10 text-foreground font-medium'
                              : 'border-border hover:bg-muted/60 text-muted-foreground'
                          }`}
                        >
                          <span className="text-[11px]">{slot}</span>
                          {visitSlot === slot && <Check className="h-3.5 w-3.5 text-accent" />}
                        </label>
                      ))}
                    </div>

                    <div className="pt-1">
                      <span className="text-[11px] text-muted-foreground block mb-1">
                        Mobile number for Gate Access Pass
                      </span>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98765 43210"
                        value={visitorPhone}
                        onChange={(e) => setVisitorPhone(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-border bg-card text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full rounded-xl py-6 text-xs uppercase tracking-widest font-semibold bg-foreground text-background hover:bg-foreground/90 shadow-md"
                  >
                    Confirm Private Site Visit
                  </Button>
                </form>
              ) : (
                /* INQUIRE / CONTACT COMPONENT */
                <div className="space-y-4">
                  <Contact listing={listing} />
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-muted/30 border border-border/50 flex items-start gap-2.5 text-[11px] text-muted-foreground leading-relaxed">
                <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  <strong>Zero Brokerage Guarantee</strong> on curated developer allotments. RERA compliance verified by EstateVista advisory.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
