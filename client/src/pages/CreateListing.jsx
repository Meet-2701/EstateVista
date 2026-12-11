import { useState, useEffect } from 'react';
import {
  getDownloadURL,
  getStorage,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { app } from '../firebase';
import { useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  Upload,
  X,
  Loader2,
  ShieldCheck,
  AlertCircle,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { formatPrice } from '@/lib/utils';

export default function CreateListing() {
  const { currentUser } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [formData, setFormData] = useState({
    imageUrls: [],
    name: '',
    description: '',
    address: '',
    type: 'rent',
    bedrooms: 1,
    bathrooms: 1,
    area: 1850,
    regularPrice: 15000000,
    discountPrice: 0,
    offer: false,
    parking: false,
    furnished: false,
  });
  const [imageUploadError, setImageUploadError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userListingCount, setUserListingCount] = useState(0);
  const [checkingQuota, setCheckingQuota] = useState(true);

  // Check how many listings user currently owns (Free hosting allows max 5)
  useEffect(() => {
    const fetchUserQuota = async () => {
      if (!currentUser?._id) return;
      try {
        setCheckingQuota(true);
        const res = await fetch(`/api/user/listings/${currentUser._id}`);
        const data = await res.json();
        if (Array.isArray(data)) {
          setUserListingCount(data.length);
        }
      } catch (err) {
        console.error('Error fetching user listing count:', err);
      } finally {
        setCheckingQuota(false);
      }
    };
    fetchUserQuota();
  }, [currentUser?._id]);

  const handleImageSubmit = () => {
    if (files.length === 0) return;

    // 1. Quota check: Max 5 images per residence
    if (files.length + formData.imageUrls.length > 5) {
      const msg = 'Free hosting quota: Maximum 5 photos permitted per residence.';
      setImageUploadError(msg);
      toast.error(msg);
      return;
    }

    // 2. File size check: Max 2MB per image
    const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
    for (let i = 0; i < files.length; i++) {
      if (files[i].size > MAX_FILE_SIZE_BYTES) {
        const sizeMb = (files[i].size / (1024 * 1024)).toFixed(1);
        const msg = `"${files[i].name}" is ${sizeMb}MB. Maximum file size allowed is 2MB per photo.`;
        setImageUploadError(msg);
        toast.error(msg);
        return;
      }
    }

    setUploading(true);
    setImageUploadError(false);
    const promises = [];

    for (let i = 0; i < files.length; i++) {
      promises.push(storeImage(files[i]));
    }

    Promise.all(promises)
      .then((urls) => {
        setFormData({
          ...formData,
          imageUrls: formData.imageUrls.concat(urls),
        });
        setImageUploadError(false);
        setUploading(false);
        toast.success(`${urls.length} photo(s) added successfully`);
      })
      .catch(() => {
        setImageUploadError('Image upload failed. Ensure images are valid and under 2MB.');
        setUploading(false);
        toast.error('Image upload failed. Please try again.');
      });
  };

  const storeImage = async (file) => {
    return new Promise((resolve, reject) => {
      const storage = getStorage(app);
      const fileName = new Date().getTime() + file.name;
      const storageRef = ref(storage, fileName);
      const uploadTask = uploadBytesResumable(storageRef, file);
      uploadTask.on(
        'state_changed',
        () => {},
        (err) => reject(err),
        () => {
          getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
            resolve(downloadURL);
          });
        }
      );
    });
  };

  const handleRemoveImage = (index) => {
    setFormData({
      ...formData,
      imageUrls: formData.imageUrls.filter((_, i) => i !== index),
    });
  };

  const handleChange = (e) => {
    if (e.target.id === 'sale' || e.target.id === 'rent') {
      setFormData({
        ...formData,
        type: e.target.id,
      });
    }

    if (
      e.target.id === 'parking' ||
      e.target.id === 'furnished' ||
      e.target.id === 'offer'
    ) {
      setFormData({
        ...formData,
        [e.target.id]: e.target.checked,
      });
    }

    if (
      e.target.type === 'number' ||
      e.target.type === 'text' ||
      e.target.type === 'textarea'
    ) {
      setFormData({
        ...formData,
        [e.target.id]: e.target.value,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData.imageUrls.length < 1) {
        toast.error('At least one photography asset is required');
        return setError('At least one photography asset is required');
      }
      if (+formData.regularPrice < +formData.discountPrice) {
        toast.error('Discount price must remain lower than standard price');
        return setError('Discount price must remain lower than standard price');
      }
      setLoading(true);
      setError(false);
      const res = await fetch('/api/listing/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          userRef: currentUser._id,
        }),
      });
      const data = await res.json();
      setLoading(false);
      if (data.success === false) {
        setError(data.message);
        toast.error(data.message);
        return;
      }
      toast.success('Residence cataloged successfully');
      navigate(`/listing/${data._id}`);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 sm:px-8 py-12">
      <div className="mb-8 pb-6 border-b border-border/70">
        <span className="text-[10px] uppercase tracking-[0.22em] text-accent font-semibold block mb-1">
          Catalog Inscription
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-normal">Publish a Residence</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Enter architectural specifications, photography, and acquisition terms.
        </p>
      </div>

      {/* Free Hosting Quota Alert Banner */}
      {!checkingQuota && userListingCount >= 5 ? (
        <div className="mb-8 p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3.5">
          <AlertCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1.5 text-xs">
            <h4 className="font-semibold text-foreground text-sm">Free Hosting Quota Reached (5 of 5 Properties)</h4>
            <p className="text-muted-foreground leading-relaxed">
              Your account currently holds {userListingCount} active properties. Because we operate on server-safe free tier hosting, accounts are restricted to a maximum of 5 active listings. Please manage or remove an existing residence from your dashboard to publish a new one.
            </p>
            <div className="pt-2">
              <Link to="/profile">
                <Button size="sm" variant="outline" className="rounded-xl text-xs">
                  Manage Existing Properties in Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-8 p-4 rounded-xl bg-muted/40 border border-border/60 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-accent shrink-0" />
            <span>
              Hosting Safety Quotas: Maximum <strong>5 properties</strong> per account ({userListingCount}/5 used) · Up to <strong>5 photos</strong> · Max <strong>2MB</strong> per photo.
            </span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Essentials */}
        <div className="p-8 rounded-2xl bg-card border border-border/80 space-y-6">
          <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground block">
            01 / Identity & Location
          </span>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs uppercase tracking-wider text-muted-foreground">
                Residence Title
              </Label>
              <Input
                type="text"
                id="name"
                placeholder="e.g. The Bel Air Glass Pavilion"
                maxLength={62}
                minLength={10}
                required
                value={formData.name}
                onChange={handleChange}
                className="rounded-xl h-11 text-sm bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address" className="text-xs uppercase tracking-wider text-muted-foreground">
                Geographic Address
              </Label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  id="address"
                  placeholder="Street, City, State or Postal Code"
                  required
                  value={formData.address}
                  onChange={handleChange}
                  className="pl-10 rounded-xl h-11 text-sm bg-background"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description" className="text-xs uppercase tracking-wider text-muted-foreground">
                Architectural Statement
              </Label>
              <Textarea
                id="description"
                placeholder="Detail the materials, light orientation, layout, and historical significance..."
                rows={4}
                required
                value={formData.description}
                onChange={handleChange}
                className="rounded-xl text-sm bg-background"
              />
            </div>
          </div>
        </div>

        {/* Contract & Amenities */}
        <div className="p-8 rounded-2xl bg-card border border-border/80 space-y-6">
          <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground block">
            02 / Contract & Specifications
          </span>

          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Disposition Type
              </Label>
              <div className="grid grid-cols-2 gap-3 max-w-xs">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'rent' })}
                  className={`py-2.5 rounded-xl border text-xs uppercase tracking-wider font-semibold transition-all ${
                    formData.type === 'rent'
                      ? 'border-foreground bg-foreground text-background shadow-sm'
                      : 'border-border bg-muted/30 text-muted-foreground hover:bg-muted'
                  }`}
                >
                  For Rent
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'sale' })}
                  className={`py-2.5 rounded-xl border text-xs uppercase tracking-wider font-semibold transition-all ${
                    formData.type === 'sale'
                      ? 'border-foreground bg-foreground text-background shadow-sm'
                      : 'border-border bg-muted/30 text-muted-foreground hover:bg-muted'
                  }`}
                >
                  For Sale
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-border/60">
              <label className="flex items-center gap-3 p-3.5 rounded-xl border border-border/80 hover:bg-muted/30 cursor-pointer">
                <Checkbox
                  id="parking"
                  checked={formData.parking}
                  onCheckedChange={(checked) => setFormData({ ...formData, parking: !!checked })}
                />
                <span className="text-xs uppercase tracking-wider font-medium">Allocated Parking</span>
              </label>

              <label className="flex items-center gap-3 p-3.5 rounded-xl border border-border/80 hover:bg-muted/30 cursor-pointer">
                <Checkbox
                  id="furnished"
                  checked={formData.furnished}
                  onCheckedChange={(checked) => setFormData({ ...formData, furnished: !!checked })}
                />
                <span className="text-xs uppercase tracking-wider font-medium">Fully Furnished</span>
              </label>

              <label className="flex items-center gap-3 p-3.5 rounded-xl border border-border/80 hover:bg-muted/30 cursor-pointer">
                <Checkbox
                  id="offer"
                  checked={formData.offer}
                  onCheckedChange={(checked) => setFormData({ ...formData, offer: !!checked })}
                />
                <span className="text-xs uppercase tracking-wider font-medium">Special Acquisition</span>
              </label>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="p-8 rounded-2xl bg-card border border-border/80 space-y-6">
          <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground block">
            03 / Capacity & Valuation
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="bedrooms" className="text-xs uppercase tracking-wider text-muted-foreground">
                Bedrooms
              </Label>
              <Input
                type="number"
                id="bedrooms"
                min={1}
                max={20}
                required
                value={formData.bedrooms}
                onChange={handleChange}
                className="rounded-xl bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bathrooms" className="text-xs uppercase tracking-wider text-muted-foreground">
                Bathrooms
              </Label>
              <Input
                type="number"
                id="bathrooms"
                min={1}
                max={20}
                required
                value={formData.bathrooms}
                onChange={handleChange}
                className="rounded-xl bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="area" className="text-xs uppercase tracking-wider text-muted-foreground">
                Super Built-up Area (sq.ft)
              </Label>
              <Input
                type="number"
                id="area"
                min={100}
                required
                value={formData.area}
                onChange={handleChange}
                className="rounded-xl bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="regularPrice" className="text-xs uppercase tracking-wider text-muted-foreground">
                Price {formData.type === 'rent' ? '(₹/mo)' : '(₹)'}
              </Label>
              <Input
                type="number"
                id="regularPrice"
                min={500}
                required
                value={formData.regularPrice}
                onChange={handleChange}
                className="rounded-xl bg-background font-semibold"
              />
              <span className="text-[10px] text-muted-foreground block truncate">
                {formatPrice(formData.regularPrice)}
              </span>
            </div>

            {formData.offer && (
              <div className="space-y-1.5">
                <Label htmlFor="discountPrice" className="text-xs uppercase tracking-wider text-accent font-semibold">
                  Promotional Price (₹)
                </Label>
                <Input
                  type="number"
                  id="discountPrice"
                  min={0}
                  required
                  value={formData.discountPrice}
                  onChange={handleChange}
                  className="rounded-xl bg-background font-semibold text-accent border-accent/40"
                />
                <span className="text-[10px] text-accent block truncate">
                  {formatPrice(formData.discountPrice)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Imagery */}
        <div className="p-8 rounded-2xl bg-card border border-border/80 space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground">
              04 / Photography Portfolio
            </span>
            <span className="text-xs text-muted-foreground">
              {formData.imageUrls.length} / 5 Uploaded (Max 2MB each)
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              type="file"
              id="images"
              accept="image/*"
              multiple
              onChange={(e) => setFiles(e.target.files)}
              className="rounded-xl bg-background"
            />
            <Button
              type="button"
              variant="outline"
              disabled={uploading || files.length === 0 || formData.imageUrls.length >= 5}
              onClick={handleImageSubmit}
              className="rounded-xl text-xs uppercase tracking-wider shrink-0 gap-2 h-10"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" /> Attach Files
                </>
              )}
            </Button>
          </div>

          {formData.imageUrls.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 pt-2">
              {formData.imageUrls.map((url, idx) => (
                <div key={url} className="relative aspect-square rounded-xl overflow-hidden border border-border group">
                  <img src={url} alt={`Upload ${idx}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-background/90 text-foreground flex items-center justify-center shadow"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                  {idx === 0 && (
                    <span className="absolute bottom-1.5 left-1.5 bg-foreground/90 text-background text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded-sm">
                      Cover
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs text-center font-medium">
            {error}
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          disabled={loading || uploading || userListingCount >= 5}
          className="w-full py-6 rounded-xl text-xs uppercase tracking-widest font-semibold"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Inscribing Residence...
            </span>
          ) : userListingCount >= 5 ? (
            'Free Hosting Quota Reached (5/5 Listings)'
          ) : (
            'Publish Residence to Catalog'
          )}
        </Button>
      </form>
    </div>
  );
}
