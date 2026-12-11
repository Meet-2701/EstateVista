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
  AlertCircle,
  Info,
  Link as LinkIcon,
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
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [formData, setFormData] = useState({
    imageUrls: [],
    name: '',
    description: '',
    address: '',
    type: 'sale',
    bedrooms: 2,
    bathrooms: 2,
    area: 1450,
    regularPrice: 15000000,
    discountPrice: 0,
    offer: false,
    parking: false,
    furnished: false,
  });
  const [imageUploadError, setImageUploadError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [userListingCount, setUserListingCount] = useState(0);
  const [checkingQuota, setCheckingQuota] = useState(true);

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
    if (!files || files.length === 0) return;

    if (files.length + formData.imageUrls.length > 5) {
      const msg = 'You can attach up to 5 photos per listing.';
      setImageUploadError(msg);
      toast.error(msg);
      return;
    }

    const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024;
    for (let i = 0; i < files.length; i++) {
      if (files[i].size > MAX_FILE_SIZE_BYTES) {
        const sizeMb = (files[i].size / (1024 * 1024)).toFixed(1);
        const msg = `"${files[i].name}" is ${sizeMb}MB. Max allowed file size is 2MB per photo.`;
        setImageUploadError(msg);
        toast.error(msg);
        return;
      }
    }

    setUploading(true);
    setImageUploadError(null);
    const promises = [];

    for (let i = 0; i < files.length; i++) {
      promises.push(storeImage(files[i]));
    }

    Promise.all(promises)
      .then((urls) => {
        setFormData((prev) => ({
          ...prev,
          imageUrls: prev.imageUrls.concat(urls),
        }));
        setImageUploadError(null);
        setUploading(false);
        toast.success(`${urls.length} photo(s) uploaded`);
      })
      .catch(() => {
        setImageUploadError(
          'File upload failed. Check that images are under 2MB, or paste a direct image URL below.'
        );
        setUploading(false);
        toast.error('Image upload failed.');
      });
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (formData.imageUrls.length >= 5) {
      toast.error('Maximum 5 photos allowed per listing.');
      return;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('Invalid protocol');
      }
      setFormData((prev) => ({
        ...prev,
        imageUrls: [...prev.imageUrls, trimmed],
      }));
      setImageUrlInput('');
      setImageUploadError(null);
    } catch {
      setImageUploadError('Please enter a valid http:// or https:// image URL.');
    }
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
    setFormData((prev) => ({
      ...prev,
      imageUrls: prev.imageUrls.filter((_, i) => i !== index),
    }));
  };

  const handleChange = (e) => {
    const { id, value, type } = e.target;
    if (type === 'number' || type === 'text' || e.target.tagName === 'TEXTAREA') {
      setFormData((prev) => ({
        ...prev,
        [id]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData.imageUrls.length < 1) {
        const msg = 'Please add at least one photo of the property.';
        toast.error(msg);
        return setError(msg);
      }
      if (formData.offer && +formData.regularPrice <= +formData.discountPrice) {
        const msg = 'Discounted price must be lower than the regular price.';
        toast.error(msg);
        return setError(msg);
      }
      setLoading(true);
      setError(null);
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
      if (!res.ok || data.success === false) {
        setError(data.message || 'Could not publish listing.');
        toast.error(data.message || 'Could not publish listing.');
        return;
      }
      toast.success('Listing published!');
      navigate(`/listing/${data._id}`);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-12">
      <div className="mb-8 pb-6 border-b border-border">
        <h1 className="font-serif text-3xl sm:text-4xl font-normal text-foreground">
          List a Property
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Provide accurate property details, pricing, and clear photos.
        </p>
      </div>

      {!checkingQuota && userListingCount >= 5 ? (
        <div className="mb-8 p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3.5">
          <AlertCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1.5 text-xs">
            <h2 className="font-semibold text-foreground text-sm">
              Listing limit reached (5 of 5 active properties)
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Each account can have up to 5 active listings at a time. Remove or update an existing property from your profile to create a new listing.
            </p>
            <div className="pt-2">
              <Link to="/profile">
                <Button size="sm" variant="outline" className="rounded-xl text-xs">
                  Manage My Listings
                </Button>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-8 p-3.5 rounded-xl bg-muted/40 border border-border flex items-center gap-2 text-xs text-muted-foreground">
          <Info className="h-4 w-4 text-brand shrink-0" />
          <span>
            Active listings: <strong className="text-foreground">{userListingCount} / 5</strong> · Up to 5 photos per property (max 2MB each).
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="p-6 sm:p-8 rounded-2xl bg-card border border-border space-y-5">
          <h2 className="text-sm font-semibold text-foreground">Property Details</h2>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs font-medium text-foreground">
                Property title
              </Label>
              <Input
                type="text"
                id="name"
                placeholder="e.g. 3 BHK Sea-Facing Apartment in Worli"
                maxLength={80}
                minLength={5}
                required
                value={formData.name}
                onChange={handleChange}
                className="rounded-xl h-11 text-sm bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address" className="text-xs font-medium text-foreground">
                Address
              </Label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  id="address"
                  placeholder="Locality, Street, City, State & PIN"
                  required
                  value={formData.address}
                  onChange={handleChange}
                  className="pl-10 rounded-xl h-11 text-sm bg-background"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description" className="text-xs font-medium text-foreground">
                Description
              </Label>
              <Textarea
                id="description"
                placeholder="Describe the layout, natural light, nearby landmarks, and included amenities..."
                rows={4}
                required
                value={formData.description}
                onChange={handleChange}
                className="rounded-xl text-sm bg-background"
              />
            </div>
          </div>
        </div>

        {/* Type & Features */}
        <div className="p-6 sm:p-8 rounded-2xl bg-card border border-border space-y-5">
          <h2 className="text-sm font-semibold text-foreground">Type & Amenities</h2>

          <div className="space-y-5">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">Listing type</Label>
              <div className="grid grid-cols-2 gap-3 max-w-xs">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'sale' })}
                  className={`py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                    formData.type === 'sale'
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border bg-muted/30 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  For Sale
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'rent' })}
                  className={`py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                    formData.type === 'rent'
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border bg-muted/30 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  For Rent
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-border">
              <label className="flex items-center gap-3 p-3.5 rounded-xl border border-border hover:bg-muted/30 cursor-pointer">
                <Checkbox
                  id="parking"
                  checked={formData.parking}
                  onCheckedChange={(checked) => setFormData({ ...formData, parking: !!checked })}
                />
                <span className="text-xs font-medium">Covered Parking</span>
              </label>

              <label className="flex items-center gap-3 p-3.5 rounded-xl border border-border hover:bg-muted/30 cursor-pointer">
                <Checkbox
                  id="furnished"
                  checked={formData.furnished}
                  onCheckedChange={(checked) => setFormData({ ...formData, furnished: !!checked })}
                />
                <span className="text-xs font-medium">Furnished</span>
              </label>

              <label className="flex items-center gap-3 p-3.5 rounded-xl border border-border hover:bg-muted/30 cursor-pointer">
                <Checkbox
                  id="offer"
                  checked={formData.offer}
                  onCheckedChange={(checked) => setFormData({ ...formData, offer: !!checked })}
                />
                <span className="text-xs font-medium">Discounted Offer</span>
              </label>
            </div>
          </div>
        </div>

        {/* Rooms & Pricing */}
        <div className="p-6 sm:p-8 rounded-2xl bg-card border border-border space-y-5">
          <h2 className="text-sm font-semibold text-foreground">Configuration & Pricing</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="bedrooms" className="text-xs font-medium text-foreground">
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
              <Label htmlFor="bathrooms" className="text-xs font-medium text-foreground">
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
              <Label htmlFor="area" className="text-xs font-medium text-foreground">
                Built-up Area (sq.ft)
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
              <Label htmlFor="regularPrice" className="text-xs font-medium text-foreground">
                {formData.type === 'rent' ? 'Monthly Rent (₹)' : 'Regular Price (₹)'}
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
              <span className="text-[11px] text-muted-foreground block truncate">
                {formatPrice(formData.regularPrice)}
              </span>
            </div>

            {formData.offer && (
              <div className="space-y-1.5">
                <Label htmlFor="discountPrice" className="text-xs font-medium text-brand">
                  Offer Price (₹)
                </Label>
                <Input
                  type="number"
                  id="discountPrice"
                  min={0}
                  required
                  value={formData.discountPrice}
                  onChange={handleChange}
                  className="rounded-xl bg-background font-semibold"
                />
                <span className="text-[11px] text-brand block truncate">
                  {formatPrice(formData.discountPrice)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Photos */}
        <div className="p-6 sm:p-8 rounded-2xl bg-card border border-border space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Photos</h2>
            <span className="text-xs text-muted-foreground">
              {formData.imageUrls.length} / 5 added (first photo is cover)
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
              disabled={uploading || !files || files.length === 0 || formData.imageUrls.length >= 5}
              onClick={handleImageSubmit}
              className="rounded-xl text-xs font-medium shrink-0 gap-2 h-10"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" /> Upload Files
                </>
              )}
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <LinkIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                type="url"
                placeholder="Or paste a direct image URL (https://...)"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                className="pl-9 rounded-xl bg-background text-xs"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={!imageUrlInput.trim() || formData.imageUrls.length >= 5}
              onClick={handleAddImageUrl}
              className="rounded-xl text-xs font-medium shrink-0 h-10"
            >
              Add URL
            </Button>
          </div>

          {imageUploadError && (
            <p className="text-xs text-destructive font-medium">{imageUploadError}</p>
          )}

          {formData.imageUrls.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 pt-2">
              {formData.imageUrls.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="relative aspect-square rounded-xl overflow-hidden border border-border group"
                >
                  <img src={url} alt={`Property ${idx + 1}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    aria-label="Remove photo"
                    className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-background/90 text-foreground flex items-center justify-center shadow"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                  {idx === 0 && (
                    <span className="absolute bottom-1.5 left-1.5 bg-foreground/90 text-background text-[10px] font-semibold px-2 py-0.5 rounded">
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
          className="w-full h-12 rounded-xl text-xs font-semibold"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Publishing...
            </span>
          ) : userListingCount >= 5 ? (
            'Listing Limit Reached (5/5)'
          ) : (
            'Publish Listing'
          )}
        </Button>
      </form>
    </div>
  );
}
