import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { cn, formatPrice, calculateEMI, formatPricePerSqft, getBHK } from '@/lib/utils';

export default function ListingItem({ listing }) {
  const [isFavorite, setIsFavorite] = useState(false);

  const fallbackImage =
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80';

  const coverImage = listing.imageUrls && listing.imageUrls[0] ? listing.imageUrls[0] : fallbackImage;
  const isRent = listing.type === 'rent';
  const effectivePrice = listing.offer ? listing.discountPrice : listing.regularPrice;

  // 99acres feature calculations
  const area = listing.area || (listing.bedrooms === 1 ? 950 : listing.bedrooms === 2 ? 1650 : listing.bedrooms === 3 ? 2450 : 4200);
  const emiData = !isRent ? calculateEMI(effectivePrice) : null;
  const pricePerSqft = formatPricePerSqft(effectivePrice, area);
  const bhkLabel = getBHK(listing.bedrooms);

  return (
    <article className="group flex flex-col w-full bg-card rounded-xl overflow-hidden border border-border/80 hover:border-foreground/30 hover:shadow-lg transition-all duration-300">
      {/* Visual Canvas */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <Link to={`/listing/${listing._id}`} className="block w-full h-full">
          <img
            src={coverImage}
            alt={listing.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
        </Link>

        {/* Minimalist Micro Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-10 pointer-events-none">
          <span className="bg-background/90 backdrop-blur-md text-foreground text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded shadow-sm border border-border/40">
            {isRent ? 'Rental' : 'For Sale'}
          </span>
          {listing.offer && (
            <span className="bg-accent text-accent-foreground text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded shadow-sm">
              Offer
            </span>
          )}
        </div>

        {/* Quiet Favorite Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsFavorite(!isFavorite);
          }}
          className="absolute top-3 right-3 h-8 w-8 rounded-full bg-background/80 hover:bg-background backdrop-blur-md flex items-center justify-center text-foreground transition-all duration-200 z-10 shadow-sm"
          aria-label="Save to favorites"
        >
          <Heart
            className={cn(
              'h-3.5 w-3.5 transition-colors',
              isFavorite ? 'fill-rose-500 text-rose-500' : 'text-foreground/80'
            )}
          />
        </button>

        {/* Floating 99acres-Style Area & BHK Pill */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white/95 text-xs pointer-events-none drop-shadow">
          <div className="flex items-center text-[11px] font-medium tracking-wide truncate mr-2">
            <MapPin className="h-3 w-3 mr-1 text-white/80 shrink-0" />
            <span className="truncate">{listing.address || 'Premium Location'}</span>
          </div>
          <span className="shrink-0 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider text-white">
            {area.toLocaleString('en-IN')} sq.ft
          </span>
        </div>
      </div>

      {/* Editorial Content Block */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          {/* BHK & Configuration Row (99acres staple) */}
          <div className="flex items-center justify-between text-[11px] text-accent font-semibold uppercase tracking-wider mb-1">
            <span>{bhkLabel}</span>
            <span className="text-muted-foreground font-normal lowercase">{pricePerSqft}</span>
          </div>

          <Link to={`/listing/${listing._id}`} className="group-hover:text-accent transition-colors block mb-1">
            <h3 className="font-serif text-lg font-normal tracking-wide text-foreground line-clamp-1">
              {listing.name}
            </h3>
          </Link>

          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {listing.description || 'Exclusive architectural residence with natural lighting and bespoke finishes.'}
          </p>
        </div>

        {/* Specs & Pricing Footer with 99acres EMI info */}
        <div className="pt-3 border-t border-border/60 flex items-end justify-between">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-semibold tracking-tight text-foreground font-display">
                {formatPrice(effectivePrice)}
              </span>
              {isRent && (
                <span className="text-[11px] text-muted-foreground font-medium">/mo</span>
              )}
              {listing.offer && (
                <span className="text-[11px] line-through text-muted-foreground/80 ml-1">
                  {formatPrice(listing.regularPrice)}
                </span>
              )}
            </div>

            {/* 99acres Estimated EMI badge for sale listings */}
            {emiData && (
              <span className="text-[10px] text-muted-foreground block mt-0.5">
                EMI starts at <strong className="text-foreground font-semibold">{emiData.formattedEMI}/mo</strong>
              </span>
            )}
          </div>

          {/* Quick Specifications */}
          <div className="text-[11px] text-muted-foreground font-medium flex items-center gap-1.5 shrink-0 text-right">
            <span>{listing.bedrooms} Beds</span>
            <span>·</span>
            <span>{listing.bathrooms} Baths</span>
          </div>
        </div>
      </div>
    </article>
  );
}
