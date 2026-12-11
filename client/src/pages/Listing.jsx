import { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { addDays, format, isSameDay, startOfDay } from 'date-fns';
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
  ChevronLeft,
  ChevronRight,
  Check,
  Building,
  Maximize2,
  CheckCircle2,
  Edit3,
} from 'lucide-react';
import Contact from '../components/Contact';
import { MortgageCalculator } from '../components/MortgageCalculator';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { Skeleton } from '@/components/ui/skeleton';
import {
  formatPrice,
  calculateEMI,
  formatPricePerSqft,
  getBHK,
  isIndianProperty,
} from '@/lib/utils';
import { useSavedListings } from '@/lib/savedListings';
import { toast } from 'sonner';

export default function Listing() {
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [contactMode, setContactMode] = useState('visit');

  const today = useMemo(() => startOfDay(new Date()), []);
  const tomorrow = useMemo(() => addDays(today, 1), [today]);

  const [visitDate, setVisitDate] = useState(() => addDays(startOfDay(new Date()), 1));
  const [visitSlot, setVisitSlot] = useState('10:00 AM - 01:00 PM');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [visitBooked, setVisitBooked] = useState(false);

  const formattedVisitDate = visitDate ? format(visitDate, 'EEE, d MMM yyyy') : '';

  const params = useParams();
  const { currentUser } = useSelector((state) => state.user);
  const { isSaved, toggleSaved } = useSavedListings();

  useEffect(() => {
    let active = true;
    const fetchListing = async () => {
      try {
        setLoading(true);
        setError(false);
        setActiveImageIndex(0);
        setVisitBooked(false);
        const res = await fetch(`/api/listing/get/${params.listingId}`);
        const data = await res.json();
        if (!active) return;
        if (!res.ok || data.success === false) {
          setError(true);
          setLoading(false);
          return;
        }
        setListing(data);
        setLoading(false);
      } catch {
        if (active) {
          setError(true);
          setLoading(false);
        }
      }
    };
    fetchListing();
    return () => {
      active = false;
    };
  }, [params.listingId]);

  const images =
    listing?.imageUrls && listing.imageUrls.length > 0
      ? listing.imageUrls
      : [
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
        ];

  const prevImage = useCallback(() => {
    setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  }, [images.length]);

  const nextImage = useCallback(() => {
    setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  }, [images.length]);

  useEffect(() => {
    if (images.length <= 1) return;
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') prevImage();
      if (e.key === 'ArrowRight') nextImage();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [images.length, prevImage, nextImage]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    toast.success('Link copied to clipboard');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleToggleSave = () => {
    if (!listing?._id) return;
    const nowSaved = toggleSaved(listing._id);
    toast.success(nowSaved ? 'Saved to shortlist' : 'Removed from shortlist');
  };

  const handleBookVisit = (e) => {
    e.preventDefault();
    if (!visitDate) {
      toast.error('Please select a visit date.');
      return;
    }
    if (!visitorPhone.trim() || visitorPhone.trim().length < 7) {
      toast.error('Please enter a valid phone number.');
      return;
    }
    setVisitBooked(true);
    toast.success(`Visit requested for ${formattedVisitDate} (${visitSlot})`);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 space-y-8">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="aspect-[16/9] sm:aspect-[21/9] w-full rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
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
        <Building className="h-11 w-11 text-muted-foreground/50 mb-3" />
        <h1 className="text-2xl font-serif text-foreground">Listing not found</h1>
        <p className="text-sm text-muted-foreground mt-1 mb-6 max-w-md">
          This property may have been sold, leased, or removed by its owner.
        </p>
        <Link to="/search">
          <Button variant="outline" className="rounded-xl text-xs font-medium">
            Browse Properties
          </Button>
        </Link>
      </div>
    );
  }

  const saved = isSaved(listing._id);
  const isRent = listing.type === 'rent';
  const effectivePrice = listing.offer ? listing.discountPrice : listing.regularPrice;
  const indian = isIndianProperty(listing);

  const superArea =
    listing.area ||
    (listing.bedrooms === 1
      ? 950
      : listing.bedrooms === 2
        ? 1650
        : listing.bedrooms === 3
          ? 2450
          : 4200);
  const carpetArea = Math.round(superArea * 0.78);
  const pricePerSqft = !isRent ? formatPricePerSqft(effectivePrice, superArea) : null;
  const configLabel = indian
    ? getBHK(listing.bedrooms)
    : `${listing.bedrooms} ${listing.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}`;
  const emiData = !isRent ? calculateEMI(effectivePrice) : null;
  const stampDuty = !isRent && indian ? Math.round(effectivePrice * 0.06) : null;
  const hasRera = indian && Boolean(listing.reraId);

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      {/* Top Action Bar */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-7 pb-4 flex items-center justify-between">
        <Link
          to="/search"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to listings</span>
        </Link>

        <div className="flex items-center gap-2 text-xs font-medium">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="rounded-xl h-9 gap-1.5 text-xs"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{copied ? 'Copied' : 'Share'}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleToggleSave}
            className="rounded-xl h-9 gap-1.5 text-xs"
          >
            <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </Button>
        </div>
      </div>

      {/* Gallery */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="relative aspect-[16/10] sm:aspect-[21/9] w-full rounded-2xl overflow-hidden bg-muted border border-border group">
          <img
            src={images[activeImageIndex]}
            alt={`${listing.name} — photo ${activeImageIndex + 1}`}
            className="w-full h-full object-cover"
          />

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevImage}
                aria-label="Previous photo"
                className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background/90 hover:bg-background text-foreground backdrop-blur-sm flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shadow-md"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={nextImage}
                aria-label="Next photo"
                className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background/90 hover:bg-background text-foreground backdrop-blur-sm flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shadow-md"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              <div className="absolute bottom-3.5 right-3.5 bg-background/90 backdrop-blur-sm text-foreground text-xs font-medium px-3 py-1 rounded-full border border-border/60">
                {activeImageIndex + 1} / {images.length}
              </div>
            </>
          )}
        </div>

        {images.length > 1 && (
          <div className="flex items-center gap-2.5 mt-3.5 overflow-x-auto pb-1 scrollbar-hide">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImageIndex(idx)}
                className={`relative aspect-[4/3] w-24 shrink-0 rounded-xl overflow-hidden border transition-all ${
                  activeImageIndex === idx
                    ? 'ring-2 ring-foreground border-transparent opacity-100'
                    : 'border-border opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Split */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Content */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground">
                  {configLabel} · {isRent ? 'For Rent' : 'For Sale'}
                </span>
                {hasRera && (
                  <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 inline-flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    RERA Registered
                  </span>
                )}
                {listing.offer && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand text-brand-foreground">
                    Special Offer
                  </span>
                )}
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-foreground leading-tight">
                {listing.name}
              </h1>

              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 text-brand shrink-0" />
                <span>{listing.address}</span>
              </p>
            </div>

            {/* Single Clean Key-Facts Strip (No Redundant Double Cards) */}
            <div className="flex flex-wrap items-center gap-y-3 gap-x-6 py-5 border-y border-border text-sm">
              <div className="flex items-center gap-2">
                <BedDouble className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium text-foreground">
                  {listing.bedrooms} {listing.bedrooms === 1 ? 'Bed' : 'Beds'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Bath className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium text-foreground">
                  {listing.bathrooms} {listing.bathrooms === 1 ? 'Bath' : 'Baths'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Maximize2 className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium text-foreground">
                  {superArea.toLocaleString('en-IN')} sq.ft
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Car className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium text-foreground">
                  {listing.parking ? 'Covered Parking' : 'Street Parking'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Armchair className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium text-foreground">
                  {listing.furnished ? 'Furnished' : 'Unfurnished'}
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-3">
              <h2 className="font-serif text-2xl font-normal text-foreground">
                About this property
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed whitespace-pre-line">
                {listing.description}
              </p>
            </div>

            {/* Clean Key-Value Property Details */}
            <div className="space-y-4 pt-6 border-t border-border">
              <h2 className="font-serif text-2xl font-normal text-foreground">
                Property details
              </h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                <div className="flex justify-between py-2 border-b border-border/60">
                  <dt className="text-muted-foreground">Built-up area</dt>
                  <dd className="font-medium text-foreground">
                    {superArea.toLocaleString('en-IN')} sq.ft
                  </dd>
                </div>
                <div className="flex justify-between py-2 border-b border-border/60">
                  <dt className="text-muted-foreground">Est. carpet area</dt>
                  <dd className="font-medium text-foreground">
                    ~{carpetArea.toLocaleString('en-IN')} sq.ft
                  </dd>
                </div>
                <div className="flex justify-between py-2 border-b border-border/60">
                  <dt className="text-muted-foreground">Availability</dt>
                  <dd className="font-medium text-emerald-600 dark:text-emerald-400">
                    {listing.possession || 'Ready to Move'}
                  </dd>
                </div>
                {pricePerSqft && (
                  <div className="flex justify-between py-2 border-b border-border/60">
                    <dt className="text-muted-foreground">Price per sq.ft</dt>
                    <dd className="font-medium text-foreground">{pricePerSqft}</dd>
                  </div>
                )}
                {listing.facing && (
                  <div className="flex justify-between py-2 border-b border-border/60">
                    <dt className="text-muted-foreground">Facing</dt>
                    <dd className="font-medium text-foreground text-right">{listing.facing}</dd>
                  </div>
                )}
                {listing.floor && (
                  <div className="flex justify-between py-2 border-b border-border/60">
                    <dt className="text-muted-foreground">Floor</dt>
                    <dd className="font-medium text-foreground text-right">{listing.floor}</dd>
                  </div>
                )}
                {listing.reraId && (
                  <div className="flex justify-between py-2 border-b border-border/60 sm:col-span-2">
                    <dt className="text-muted-foreground">
                      {hasRera ? 'RERA Registration ID' : 'Reference ID'}
                    </dt>
                    <dd className="font-mono text-xs font-medium text-foreground">
                      {listing.reraId}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {/* EMI Calculator — sale listings only */}
            {!isRent && (
              <div className="pt-6 border-t border-border">
                <MortgageCalculator price={effectivePrice} />
              </div>
            )}
          </div>

          {/* Right Column: Clean Sticky Pricing & Inquiry Card */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 p-6 sm:p-7 rounded-2xl bg-card border border-border shadow-sm space-y-6">
              <div>
                <span className="text-xs text-muted-foreground font-medium block mb-1">
                  {isRent ? 'Monthly Rent' : 'Asking Price'}
                </span>
                <div className="flex items-baseline flex-wrap gap-2">
                  <span className="font-display text-3xl font-semibold text-foreground tracking-tight">
                    {formatPrice(effectivePrice)}
                  </span>
                  {isRent ? (
                    <span className="text-sm text-muted-foreground">/ month</span>
                  ) : (
                    pricePerSqft && (
                      <span className="text-xs text-muted-foreground">({pricePerSqft})</span>
                    )
                  )}
                </div>

                {listing.offer && listing.regularPrice > listing.discountPrice && (
                  <div className="mt-1.5 flex items-center gap-2 text-xs">
                    <span className="text-muted-foreground line-through">
                      {formatPrice(listing.regularPrice)}
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                      Save {formatPrice(listing.regularPrice - listing.discountPrice)}
                    </span>
                  </div>
                )}

                {!isRent && (
                  <div className="mt-4 pt-4 border-t border-border text-xs text-muted-foreground space-y-2">
                    <div className="flex justify-between">
                      <span>Base Price</span>
                      <span className="font-medium text-foreground">
                        {formatPrice(effectivePrice, { compact: false })}
                      </span>
                    </div>
                    {stampDuty && (
                      <div className="flex justify-between">
                        <span>Est. Stamp Duty & Reg. (~6%)</span>
                        <span className="font-medium text-foreground">
                          {formatPrice(stampDuty)}
                        </span>
                      </div>
                    )}
                    {emiData && (
                      <div className="flex justify-between text-brand font-semibold pt-1">
                        <span>Est. EMI (8.5%, 20 yrs)</span>
                        <span>{emiData.formattedEMI}/mo</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {currentUser && listing.userRef === currentUser._id ? (
                <div className="space-y-3 pt-4 border-t border-border">
                  <p className="text-xs text-muted-foreground">
                    You are the owner of this listing.
                  </p>
                  <Link to={`/update-listing/${listing._id}`} className="block">
                    <Button variant="outline" className="w-full rounded-xl h-11 text-xs font-semibold gap-2">
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit Listing</span>
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-5 pt-4 border-t border-border">
                  <div className="grid grid-cols-2 p-1 bg-muted rounded-xl text-xs font-medium">
                    <button
                      type="button"
                      onClick={() => setContactMode('visit')}
                      className={`py-2 rounded-lg transition-all ${
                        contactMode === 'visit'
                          ? 'bg-card text-foreground shadow-sm font-semibold'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      Schedule a Visit
                    </button>
                    <button
                      type="button"
                      onClick={() => setContactMode('inquire')}
                      className={`py-2 rounded-lg transition-all ${
                        contactMode === 'inquire'
                          ? 'bg-card text-foreground shadow-sm font-semibold'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      Contact Owner
                    </button>
                  </div>

                  {contactMode === 'visit' ? (
                    visitBooked ? (
                      <div className="p-5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-3 text-xs">
                        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold text-sm">
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          <span>Visit Request Received</span>
                        </div>
                        <p className="text-muted-foreground leading-relaxed">
                          Requested for <strong className="text-foreground">{formattedVisitDate}</strong> ({visitSlot}). Confirmation will be shared at{' '}
                          <strong className="text-foreground">{visitorPhone}</strong>.
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setVisitBooked(false)}
                          className="rounded-lg text-xs"
                        >
                          Modify Request
                        </Button>
                      </div>
                    ) : (
                      <form onSubmit={handleBookVisit} className="space-y-4 text-xs">
                        <div className="space-y-2">
                          <span className="font-medium text-foreground block">Preferred date</span>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setVisitDate(today)}
                              className={`py-2 rounded-xl border text-center transition-colors ${
                                visitDate && isSameDay(visitDate, today)
                                  ? 'border-primary bg-primary text-primary-foreground font-semibold'
                                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
                              }`}
                            >
                              Today
                            </button>
                            <button
                              type="button"
                              onClick={() => setVisitDate(tomorrow)}
                              className={`py-2 rounded-xl border text-center transition-colors ${
                                visitDate && isSameDay(visitDate, tomorrow)
                                  ? 'border-primary bg-primary text-primary-foreground font-semibold'
                                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
                              }`}
                            >
                              Tomorrow
                            </button>
                          </div>
                          <DatePicker
                            value={visitDate}
                            onChange={setVisitDate}
                            minDate={today}
                            placeholder="Pick another date"
                          />
                        </div>

                        <div className="space-y-2">
                          <span className="font-medium text-foreground block">Time slot</span>
                          <div className="space-y-1.5">
                            {[
                              '10:00 AM - 01:00 PM',
                              '02:00 PM - 05:00 PM',
                              '05:00 PM - 07:30 PM',
                            ].map((slot) => (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => setVisitSlot(slot)}
                                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
                                  visitSlot === slot
                                    ? 'border-foreground/50 bg-secondary/70 text-foreground font-medium'
                                    : 'border-border bg-background hover:bg-muted/40 text-muted-foreground'
                                }`}
                              >
                                <span>{slot}</span>
                                {visitSlot === slot && <Check className="h-3.5 w-3.5 text-brand" />}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label htmlFor="visitor-phone" className="font-medium text-foreground block">
                            Phone number
                          </label>
                          <input
                            id="visitor-phone"
                            type="tel"
                            required
                            placeholder="+91 98765 43210"
                            value={visitorPhone}
                            onChange={(e) => setVisitorPhone(e.target.value)}
                            className="w-full h-10 px-3.5 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                          />
                        </div>

                        <Button
                          type="submit"
                          className="w-full rounded-xl h-11 text-xs font-semibold"
                        >
                          Request Property Visit
                        </Button>
                      </form>
                    )
                  ) : (
                    <Contact listing={listing} />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
