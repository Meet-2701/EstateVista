import Listing from '../models/listing.model.js';
import { errorHandler } from '../utils/error.js';

export const createListing = async (req, res, next) => {
  try {
    // Backend Safety & Free-Hosting Quota Checks
    // 1. Restrict 1 user to a maximum of 5 property listings
    const userListingCount = await Listing.countDocuments({ userRef: req.user.id });
    if (userListingCount >= 5) {
      return next(
        errorHandler(
          400,
          'Hosting Quota Reached: Free hosting allows a maximum of 5 property listings per account.'
        )
      );
    }

    // 2. Validate photos: 1 to 5 photos max
    if (
      !req.body.imageUrls ||
      !Array.isArray(req.body.imageUrls) ||
      req.body.imageUrls.length === 0
    ) {
      return next(errorHandler(400, 'Please provide at least 1 photo for your listing.'));
    }

    if (req.body.imageUrls.length > 5) {
      return next(
        errorHandler(
          400,
          'Hosting Quota Reached: Maximum 5 photos allowed per property on the free hosting plan.'
        )
      );
    }

    const listing = await Listing.create({
      ...req.body,
      userRef: req.user.id,
    });
    return res.status(201).json(listing);
  } catch (error) {
    next(error);
  }
};

export const deleteListing = async (req, res, next) => {
  const listing = await Listing.findById(req.params.id);

  if (!listing) {
    return next(errorHandler(404, 'Listing not found!'));
  }

  if (req.user.id !== listing.userRef) {
    return next(errorHandler(401, 'You can only delete your own listings!'));
  }

  try {
    await Listing.findByIdAndDelete(req.params.id);
    res.status(200).json('Listing has been deleted!');
  } catch (error) {
    next(error);
  }
};

export const updateListing = async (req, res, next) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    return next(errorHandler(404, 'Listing not found!'));
  }
  if (req.user.id !== listing.userRef) {
    return next(errorHandler(401, 'You can only update your own listings!'));
  }

  // Quota check: max 5 photos
  if (req.body.imageUrls && Array.isArray(req.body.imageUrls) && req.body.imageUrls.length > 5) {
    return next(
      errorHandler(
        400,
        'Hosting Quota Reached: Maximum 5 photos allowed per property on the free hosting plan.'
      )
    );
  }

  try {
    const updatedListing = await Listing.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.status(200).json(updatedListing);
  } catch (error) {
    next(error);
  }
};

export const getListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return next(errorHandler(404, 'Listing not found!'));
    }
    res.status(200).json(listing);
  } catch (error) {
    next(error);
  }
};

export const getListings = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 9;
    const startIndex = parseInt(req.query.startIndex) || 0;
    let offer = req.query.offer;

    if (offer === undefined || offer === 'false') {
      offer = { $in: [false, true] };
    }

    let furnished = req.query.furnished;

    if (furnished === undefined || furnished === 'false') {
      furnished = { $in: [false, true] };
    }

    let parking = req.query.parking;

    if (parking === undefined || parking === 'false') {
      parking = { $in: [false, true] };
    }

    let type = req.query.type;

    if (type === undefined || type === 'all') {
      type = { $in: ['sale', 'rent'] };
    }

    const searchTerm = req.query.searchTerm || '';
    const sort = req.query.sort || 'createdAt';
    const order = req.query.order || 'desc';

    const query = {
      $or: [
        { name: { $regex: searchTerm, $options: 'i' } },
        { address: { $regex: searchTerm, $options: 'i' } },
      ],
      offer,
      furnished,
      parking,
      type,
    };

    // 99acres Feature: BHK / Bedroom filtering
    const bedrooms = req.query.bedrooms;
    if (bedrooms && bedrooms !== 'all') {
      if (bedrooms === '4+' || parseInt(bedrooms) >= 4) {
        query.bedrooms = { $gte: 4 };
      } else {
        query.bedrooms = parseInt(bedrooms);
      }
    }

    // 99acres Feature: Budget range filtering (in INR)
    const minPrice = req.query.minPrice;
    const maxPrice = req.query.maxPrice;
    if (minPrice || maxPrice) {
      query.regularPrice = {};
      if (minPrice) query.regularPrice.$gte = Number(minPrice);
      if (maxPrice) query.regularPrice.$lte = Number(maxPrice);
    }

    const listings = await Listing.find(query)
      .sort({ [sort]: order })
      .limit(limit)
      .skip(startIndex);

    return res.status(200).json(listings);
  } catch (error) {
    next(error);
  }
};
