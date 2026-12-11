import { Link } from 'react-router-dom';
import { Heart, MapPin, BedDouble, Bath, Maximize2 } from 'lucide-react';
import {
  cn,
  formatPrice,
  calculateEMI,
  formatPricePerSqft,
} from '@/lib/utils';
import { useSavedListings } from '@/lib/savedListings';
import { toast } from 'sonner';

export default function ListingItem({ listing }) {
  const { isSaved, toggleSaved } = useSavedListings();
  const saved = isSaved(listing._id);

  const fallbackImage =
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80';

  const coverImage =
    listing.imageUrls && listing.imageUrls[0] ? listing.imageUrls[0] : fallbackImage;
  const isRent = listing.type === 'rent';
  const effectivePrice = listing.offer ? listing.discountPrice : listing.regularPrice;

  const area =
    listing.area ||
    (listing.bedrooms === 1
      ? 950
      : listing.bedrooms === 2
        ? 1650
        : listing.bedrooms === 3
          ? 2450
          : 4200);
  const emiData = !isRent ? calculateEMI(effectivePrice) : null;
  const pricePerSqft = !isRent ? formatPricePerSqft(effectivePrice, area) : null;

  const handleToggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const nowSaved = toggleSaved(listing._id);
    toast.success(nowSaved ? 'Saved to shortlist' : 'Removed from shortlist');
  };

  return (
    <article className="group flex flex-col w-full bg-card rounded-2xl overflow-hidden border border-border hover:border-foreground/25 hover:shadow-lg transition-all duration-200">
      {/* Photo Stage */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        <Link to={`/listing/${listing._id}`} className="block w-full h-full">
          <img
            src={coverImage}
            alt={listing.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
          />
        </Link>

        {/* Top-left Status Pills */}
        <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 z-10 pointer-events-none">
          <span className="bg-background/95 backdrop-blur-sm text-foreground text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm">
            {isRent ? 'For Rent' : 'For Sale'}
          </span>
          {listing.offer && (
            <span className="bg-brand text-brand-foreground text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm">
              Offer
            </span>
          )}
        </div>

        {/* Save Button */}
        <button
          type="button"
          onClick={handleToggleFavorite}
          className="absolute top-3.5 right-3.5 h-8 w-8 rounded-full bg-background/90 hover:bg-background backdrop-blur-sm flex items-center justify-center text-foreground transition-colors z-10 shadow-sm"
          aria-label={saved ? 'Remove from saved' : 'Save property'}
        >
          <Heart
            className={cn(
              'h-4 w-4 transition-colors',
              saved ? 'fill-rose-500 text-rose-500' : 'text-foreground/75'
            )}
          />
        </button>
      </div>

      {/* Card Body */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div className="space-y-1.5">
          {/* Price Row */}
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="text-xl font-semibold tracking-tight text-foreground font-display">
                {formatPrice(effectivePrice)}
              </span>
              {isRent && <span className="text-xs text-muted-foreground">/mo</span>}
              {listing.offer && listing.regularPrice > listing.discountPrice && (
                <span className="text-xs line-through text-muted-foreground">
                  {formatPrice(listing.regularPrice)}
                </span>
              )}
            </div>
            {emiData ? (
              <span className="text-[11px] text-muted-foreground shrink-0">
                EMI {emiData.formattedEMI}/mo
              </span>
            ) : (
              <span className="text-[11px] text-muted-foreground shrink-0">
                {listing.furnished ? 'Furnished' : 'Unfurnished'}
              </span>
            )}
          </div>

          {/* Title */}
          <Link
            to={`/listing/${listing._id}`}
            className="block group-hover:text-brand transition-colors"
          >
            <h3 className="font-serif text-[21px] leading-snug font-medium text-foreground line-clamp-1">
              {listing.name}
            </h3>
          </Link>

          {/* Address */}
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-brand" />
            <span className="truncate">{listing.address}</span>
          </p>
        </div>

        {/* Clean Specs Footer */}
        <div className="pt-3.5 border-t border-border/70 flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-3.5">
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="h-3.5 w-3.5" />
              <span>{listing.bedrooms}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Bath className="h-3.5 w-3.5" />
              <span>{listing.bathrooms}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Maximize2 className="h-3 w-3" />
              <span>{area.toLocaleString('en-IN')} sq.ft</span>
            </span>
          </div>

          {pricePerSqft && (
            <span className="text-[11px] text-muted-foreground shrink-0 hidden sm:inline">
              {pricePerSqft}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
