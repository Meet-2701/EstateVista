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
  const { currentUser, loading, error } = useSelector((state) => state.user);
  const [file, setFile] = useState(undefined);
  const [filePerc, setFilePerc] = useState(0);
  const [formData, setFormData] = useState({});
  const [userListings, setUserListings] = useState([]);
  const [loadingListings, setLoadingListings] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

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

  const handleFileUpload = (file) => {
    const storage = getStorage(app);
    const fileName = new Date().getTime() + file.name;
    const storageRef = ref(storage, fileName);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress =
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setFilePerc(Math.round(progress));
      },
      (err) => {
        toast.error('Image upload failed (< 2MB file required)');
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          setFormData((prev) => ({ ...prev, avatar: downloadURL }));
          toast.success('Avatar ready. Click Save Changes.');
        });
      }
    );
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      dispatch(updateUserStart());
      const res = await fetch(`/api/user/update/${currentUser._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(updateUserFailure(data.message));
        toast.error(data.message);
        return;
      }

      dispatch(updateUserSuccess(data));
      toast.success('Profile details updated successfully');
    } catch (err) {
      dispatch(updateUserFailure(err.message));
      toast.error(err.message);
    }
  };

  const handleDeleteUser = async () => {
    if (!window.confirm('Are you sure you wish to permanently close this account?')) return;
    try {
      dispatch(deleteUserStart());
      const res = await fetch(`/api/user/delete/${currentUser._id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(deleteUserFailure(data.message));
        toast.error(data.message);
        return;
      }
      dispatch(deleteUserSuccess(data));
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
      if (data.success === false) {
        dispatch(deleteUserFailure(data.message));
        return;
      }
      dispatch(deleteUserSuccess(data));
      navigate('/');
    } catch (err) {
      dispatch(deleteUserFailure(err.message));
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
    } catch (err) {
      setLoadingListings(false);
    }
  };

  const handleListingDelete = async (listingId) => {
    if (!window.confirm('Are you sure you want to withdraw this residence?')) return;
    try {
      const res = await fetch(`/api/listing/delete/${listingId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success === false) {
        toast.error(data.message);
        return;
      }
      setUserListings((prev) => prev.filter((listing) => listing._id !== listingId));
      toast.success('Residence withdrawn from public catalog');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 sm:px-8 py-12 space-y-12">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-6 border-b border-border/70 gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-[0.22em] text-accent font-semibold block mb-1">
            Private Dashboard
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal">Account & Portfolio</h1>
        </div>
        <Link to="/create-listing">
          <Button className="gap-2 rounded-xl text-xs uppercase tracking-wider font-semibold">
            <Plus className="h-4 w-4" />
            <span>Publish Residence</span>
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Account Profile (4 cols) */}
        <div className="lg:col-span-4 p-8 rounded-2xl bg-card border border-border/80 space-y-6">
          <div className="flex flex-col items-center text-center space-y-4">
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
              <div className="h-24 w-24 rounded-full overflow-hidden border border-border shadow relative">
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
              <h2 className="font-serif text-xl font-normal text-foreground">{currentUser.username}</h2>
              <p className="text-xs text-muted-foreground">{currentUser.email}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="username" className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Username
              </Label>
              <Input
                type="text"
                id="username"
                defaultValue={currentUser.username}
                onChange={handleChange}
                className="rounded-xl h-10 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Email
              </Label>
              <Input
                type="email"
                id="email"
                defaultValue={currentUser.email}
                onChange={handleChange}
                className="rounded-xl h-10 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-[11px] uppercase tracking-wider text-muted-foreground">
                New Password (optional)
              </Label>
              <Input
                type="password"
                id="password"
                placeholder="••••••••"
                onChange={handleChange}
                className="rounded-xl h-10 text-xs bg-background"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl text-xs uppercase tracking-wider font-semibold h-10 mt-2"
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

          <div className="pt-4 border-t border-border/60 flex items-center justify-between text-xs font-medium">
            <button
              type="button"
              onClick={handleDeleteUser}
              className="text-destructive hover:underline"
            >
              Close Account
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="text-muted-foreground hover:text-foreground flex items-center gap-1"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Right Column: Holdings Portfolio (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-normal text-foreground">
              Published Residences
            </h2>
            <span className="text-xs text-muted-foreground">
              {userListings.length} {userListings.length === 1 ? 'Holding' : 'Holdings'}
            </span>
          </div>

          {loadingListings ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-20 w-full rounded-xl bg-muted/60 animate-pulse" />
              ))}
            </div>
          ) : userListings.length === 0 ? (
            <div className="p-16 text-center rounded-2xl border border-dashed border-border/80 flex flex-col items-center">
              <Building className="h-10 w-10 text-muted-foreground/40 mb-3" />
              <h3 className="font-serif text-xl font-normal">No Published Residences</h3>
              <p className="text-xs text-muted-foreground mt-1 mb-5 max-w-xs">
                You have not yet cataloged any properties on EstateVista.
              </p>
              <Link to="/create-listing">
                <Button size="sm" className="rounded-xl text-xs uppercase tracking-wider">
                  Post Your First Holding
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {userListings.map((listing) => (
                <div
                  key={listing._id}
                  className="p-4 rounded-xl bg-card border border-border/80 flex flex-col sm:flex-row items-center justify-between gap-4 hover:border-foreground/30 transition-colors"
                >
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <img
                      src={listing.imageUrls?.[0] || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=200&q=80'}
                      alt={listing.name}
                      className="h-14 w-20 rounded-lg object-cover bg-muted shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/listing/${listing._id}`}
                        className="font-serif text-base text-foreground hover:text-accent transition-colors line-clamp-1"
                      >
                        {listing.name}
                      </Link>
                      <p className="text-xs text-muted-foreground truncate">{listing.address}</p>
                      <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">
                        {listing.type === 'rent' ? 'Rental' : 'For Sale'} · {formatPrice(listing.offer ? listing.discountPrice : listing.regularPrice)}
                        {listing.type === 'rent' && '/mo'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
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
