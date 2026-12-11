import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    regularPrice: {
      type: Number,
      required: true,
    },
    discountPrice: {
      type: Number,
      required: true,
    },
    bathrooms: {
      type: Number,
      required: true,
    },
    bedrooms: {
      type: Number,
      required: true,
    },
    furnished: {
      type: Boolean,
      required: true,
    },
    parking: {
      type: Boolean,
      required: true,
    },
    type: {
      type: String,
      required: true,
    },
    offer: {
      type: Boolean,
      required: true,
    },
    imageUrls: {
      type: Array,
      required: true,
    },
    userRef: {
      type: String,
      required: true,
    },
    // 99acres inspired property attributes
    area: {
      type: Number,
      default: 1850, // in sq.ft
    },
    possession: {
      type: String,
      default: 'Ready to Move',
    },
    reraId: {
      type: String,
      default: 'PRM/KA/RERA/1251/310/PR/171015',
    },
    facing: {
      type: String,
      default: 'East Facing (Vastu Compliant)',
    },
    floor: {
      type: String,
      default: 'Higher Floor',
    },
  },
  { timestamps: true }
);

const Listing = mongoose.model('Listing', listingSchema);

export default Listing;
