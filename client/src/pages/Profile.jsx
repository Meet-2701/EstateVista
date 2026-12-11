import { useSelector, useDispatch } from 'react-redux';
import { useRef, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  getDownloadURL,
  getStorage,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { app } from '../firebase';
import {
  updateUserStart,
  updateUserSuccess,
  updateUserFailure,
  deleteUserFailure,
  deleteUserStart,
  deleteUserSuccess,
  signOutUserStart,
  signOutUserSuccess,
  signOutUserFailure,
} from '../redux/user/userSlice';
import {
  Camera,
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  LogOut,
  Building,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function Profile() {
  const fileRef = useRef(null);
  const { currentUser, loading } = useSelector((state) => state.user);
  const [file, setFile] = useState(undefined);
  const [filePerc, setFilePerc] = useState(0);
  const [formData, setFormData] = useState({
    username: currentUser?.username || '',
    email: currentUser?.email || '',
    password: '',
    avatar: currentUser?.avatar || '',
  });
  const [userListings, setUserListings] = useState([]);
  const [loadingListings, setLoadingListings] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser) {
      setFormData((prev) => ({
        ...prev,
        username: currentUser.username || '',
        email: currentUser.email || '',
        avatar: prev.avatar || currentUser.avatar || '',
      }));
    }
  }, [currentUser]);

  useEffect(() => {
    if (file) {
      handleFileUpload(file);
    }
  }, [file]);

  useEffect(() => {
    if (currentUser?._id) {
      fetchUserListings();
    }
  }, [currentUser?._id]);

  const handleFileUpload = (selectedFile) => {
    const storage = getStorage(app);
    const fileName = new Date().getTime() + selectedFile.name;
    const storageRef = ref(storage, fileName);
    const uploadTask = uploadBytesResumable(storageRef, selectedFile);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setFilePerc(Math.round(progress));
      },
      () => {
        setFilePerc(0);
        toast.error('Image upload failed. Please choose an image under 2MB.');
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          setFormData((prev) => ({ ...prev, avatar: downloadURL }));
          setFilePerc(100);
          toast.success('Photo uploaded. Click Save Changes to apply.');
        });
      }
    );
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password && formData.password.length < 6) {
      toast.error('New password must be at least 6 characters long.');
      return;
    }

    const payload = {
      username: formData.username.trim(),
      email: formData.email.trim(),
      avatar: formData.avatar,
    };
    if (formData.password) {
      payload.password = formData.password;
    }

    try {
      dispatch(updateUserStart());
      const res = await fetch(`/api/user/update/${currentUser._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || data.success === false) {
        dispatch(updateUserFailure(data.message));
        toast.error(data.message || 'Unable to update profile.');
        return;
      }

      dispatch(updateUserSuccess(data));
      setFormData((prev) => ({ ...prev, password: '' }));
      toast.success('Profile updated');
    } catch (err) {
      dispatch(updateUserFailure(err.message));
      toast.error('Unable to reach server.');
    }
  };

  const handleDeleteUser = async () => {
    if (
      !window.confirm(
        'Are you sure you want to permanently delete your account and all your listings?'
      )
    ) {
      return;
    }
    try {
      dispatch(deleteUserStart());
      const res = await fetch(`/api/user/delete/${currentUser._id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || data.success === false) {
        dispatch(deleteUserFailure(data.message));
        toast.error(data.message || 'Could not delete account.');
        return;
      }
      dispatch(deleteUserSuccess(data));
      toast.success('Account deleted');
      navigate('/');
    } catch (err) {
      dispatch(deleteUserFailure(err.message));
    }
  };

  const handleSignOut = async () => {
    try {
      dispatch(signOutUserStart());
      const res = await fetch('/api/auth/signout');
      const data = await res.json();
      if (!res.ok || data.success === false) {
        dispatch(signOutUserFailure(data.message));
        return;
      }
      dispatch(signOutUserSuccess());
      toast.success('Logged out');
      navigate('/');
    } catch (err) {
      dispatch(signOutUserFailure(err.message));
    }
  };

  const fetchUserListings = async () => {
    try {
      setLoadingListings(true);
      const res = await fetch(`/api/user/listings/${currentUser._id}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setUserListings(data);
      }
      setLoadingListings(false);
    } catch {
      setLoadingListings(false);
    }
  };

  const handleListingDelete = async (listingId) => {
    if (!window.confirm('Delete this listing permanently?')) return;
    try {
      const res = await fetch(`/api/listing/delete/${listingId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || data.success === false) {
        toast.error(data.message || 'Could not delete listing.');
        return;
      }
      setUserListings((prev) => prev.filter((listing) => listing._id !== listingId));
      toast.success('Listing deleted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-6 border-b border-border gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-foreground">
            Profile & My Listings
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Manage your account details and published properties.
          </p>
        </div>
        <Link to="/create-listing">
          <Button className="gap-2 rounded-xl text-xs font-semibold h-10 px-4">
            <Plus className="h-4 w-4" />
            <span>Add New Listing</span>
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Account Details */}
        <div className="lg:col-span-4 p-6 sm:p-7 rounded-2xl bg-card border border-border space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <div
              className="relative group cursor-pointer"
              onClick={() => fileRef.current.click()}
            >
              <input
                onChange={(e) => setFile(e.target.files[0])}
                type="file"
                ref={fileRef}
                hidden
                accept="image/*"
              />
              <div className="h-24 w-24 rounded-full overflow-hidden border border-border shadow-sm relative">
                <img
                  src={formData.avatar || currentUser.avatar}
                  alt={currentUser.username}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="h-5 w-5 text-white" />
                </div>
              </div>
              {filePerc > 0 && filePerc < 100 && (
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-foreground text-background text-[10px] font-mono px-2 py-0.5 rounded-full shadow">
                  {filePerc}%
                </span>
              )}
            </div>

            <div>
              <h2 className="font-serif text-xl font-normal text-foreground">
                {currentUser.username}
              </h2>
              <p className="text-xs text-muted-foreground">{currentUser.email}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <Label htmlFor="profile-username" className="text-xs font-medium text-foreground">
                Username
              </Label>
              <Input
                type="text"
                id="profile-username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                className="rounded-xl h-10 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-email" className="text-xs font-medium text-foreground">
                Email address
              </Label>
              <Input
                type="email"
                id="profile-email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="rounded-xl h-10 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-password" className="text-xs font-medium text-foreground">
                New password <span className="text-muted-foreground font-normal">(optional)</span>
              </Label>
              <Input
                type="password"
                id="profile-password"
                name="password"
                autoComplete="new-password"
                placeholder="Leave blank to keep current"
                value={formData.password}
                onChange={handleChange}
                className="rounded-xl h-10 text-xs bg-background"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl text-xs font-semibold h-10 mt-2"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                </span>
              ) : (
                'Save Changes'
              )}
            </Button>
          </form>

          <div className="pt-4 border-t border-border flex items-center justify-between text-xs font-medium">
            <button
              type="button"
              onClick={handleDeleteUser}
              className="text-destructive hover:underline"
            >
              Delete Account
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="text-muted-foreground hover:text-foreground flex items-center gap-1"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log out</span>
            </button>
          </div>
        </div>

        {/* User Listings */}
        <div className="lg:col-span-8 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-normal text-foreground">My Listings</h2>
            <span className="text-xs text-muted-foreground">
              {userListings.length} / 5 active
            </span>
          </div>

          {loadingListings ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-20 w-full rounded-xl bg-muted/60 animate-pulse" />
              ))}
            </div>
          ) : userListings.length === 0 ? (
            <div className="p-14 text-center rounded-2xl border border-dashed border-border bg-card/40 flex flex-col items-center">
              <Building className="h-10 w-10 text-muted-foreground/45 mb-3" />
              <h3 className="font-serif text-xl font-normal">No listings yet</h3>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1 mb-5 max-w-xs">
                Publish a property for sale or rent to manage it from here.
              </p>
              <Link to="/create-listing">
                <Button size="sm" className="rounded-xl text-xs font-semibold px-4">
                  Create Your First Listing
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {userListings.map((listing) => (
                <div
                  key={listing._id}
                  className="p-4 rounded-xl bg-card border border-border flex flex-col sm:flex-row items-center justify-between gap-4 hover:border-foreground/25 transition-colors"
                >
                  <div className="flex items-center gap-4 w-full sm:w-auto min-w-0">
                    <img
                      src={
                        listing.imageUrls?.[0] ||
                        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=200&q=80'
                      }
                      alt={listing.name}
                      className="h-14 w-20 rounded-lg object-cover bg-muted shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/listing/${listing._id}`}
                        className="font-serif text-base font-medium text-foreground hover:text-brand transition-colors line-clamp-1"
                      >
                        {listing.name}
                      </Link>
                      <p className="text-xs text-muted-foreground truncate">{listing.address}</p>
                      <span className="text-xs text-foreground font-medium">
                        {listing.type === 'rent' ? 'For Rent' : 'For Sale'} ·{' '}
                        {formatPrice(
                          listing.offer ? listing.discountPrice : listing.regularPrice
                        )}
                        {listing.type === 'rent' && '/mo'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
                    <Link to={`/listing/${listing._id}`}>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                    <Link to={`/update-listing/${listing._id}`}>
                      <Button variant="outline" size="sm" className="rounded-lg h-8 text-xs">
                        <Edit3 className="h-3.5 w-3.5 mr-1" />
                        <span>Edit</span>
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleListingDelete(listing._id)}
                      className="text-destructive hover:text-destructive h-8 rounded-lg"
                      aria-label="Delete listing"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
