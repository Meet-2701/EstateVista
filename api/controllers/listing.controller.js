import Listing from '../models/listing.model.js';
import { errorHandler } from '../utils/error.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const createListing = async (req, res, next) => {
  try {
    const userListingCount = await Listing.countDocuments({ userRef: req.user.id });
    if (userListingCount >= 5) {
      return next(
        errorHandler(
          400,
          'Listing limit reached: You can publish up to 5 active properties per account.'
        )
      );
    }

    if (
      !req.body.imageUrls ||
      !Array.isArray(req.body.imageUrls) ||
      req.body.imageUrls.length === 0
    ) {
      return next(errorHandler(400, 'Please provide at least one photo for your listing.'));
    }

    if (req.body.imageUrls.length > 5) {
      return next(errorHandler(400, 'A maximum of 5 photos is allowed per listing.'));
    }

    const regularPrice = Number(req.body.regularPrice);
    const discountPrice = req.body.offer ? Number(req.body.discountPrice || 0) : 0;

    if (req.body.offer && discountPrice >= regularPrice) {
      return next(errorHandler(400, 'Discounted price must be lower than the regular price.'));
    }

    const listing = await Listing.create({
      ...req.body,
      regularPrice,
      discountPrice,
      userRef: req.user.id,
    });
    return res.status(201).json(listing);
  } catch (error) {
    next(error);
  }
};

export const deleteListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return next(errorHandler(404, 'Listing not found.'));
    }

    if (req.user.id !== listing.userRef) {
      return next(errorHandler(401, 'You can only delete your own listings.'));
    }

    await Listing.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Listing deleted.' });
  } catch (error) {
    next(error);
  }
};

export const updateListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return next(errorHandler(404, 'Listing not found.'));
    }
    if (req.user.id !== listing.userRef) {
      return next(errorHandler(401, 'You can only update your own listings.'));
    }

    if (req.body.imageUrls && Array.isArray(req.body.imageUrls) && req.body.imageUrls.length > 5) {
      return next(errorHandler(400, 'A maximum of 5 photos is allowed per listing.'));
    }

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
      return next(errorHandler(404, 'Listing not found.'));
    }
    res.status(200).json(listing);
  } catch (error) {
    next(error);
  }
};

export const getListings = async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 9, 1), 50);
    const startIndex = Math.max(parseInt(req.query.startIndex, 10) || 0, 0);

    let offer = req.query.offer;
    if (offer === undefined || offer === 'false') {
      offer = { $in: [false, true] };
    } else {
      offer = true;
    }

    let furnished = req.query.furnished;
    if (furnished === undefined || furnished === 'false') {
      furnished = { $in: [false, true] };
    } else {
      furnished = true;
    }

    let parking = req.query.parking;
    if (parking === undefined || parking === 'false') {
      parking = { $in: [false, true] };
    } else {
      parking = true;
    }

    let type = req.query.type;
    if (type === undefined || type === 'all') {
      type = { $in: ['sale', 'rent'] };
    }

    const rawSearch = (req.query.searchTerm || '').trim();
    const safeSearch = escapeRegex(rawSearch);

    const allowedSorts = ['createdAt', 'regularPrice', 'area'];
    const sort = allowedSorts.includes(req.query.sort) ? req.query.sort : 'createdAt';
    const order = req.query.order === 'asc' ? 1 : -1;

    const query = {
      offer,
      furnished,
      parking,
      type,
    };

    if (safeSearch) {
      query.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { address: { $regex: safeSearch, $options: 'i' } },
        { description: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    const bedrooms = req.query.bedrooms;
    if (bedrooms && bedrooms !== 'all') {
      if (bedrooms === '4+' || parseInt(bedrooms, 10) >= 4) {
        query.bedrooms = { $gte: 4 };
      } else {
        const parsedBeds = parseInt(bedrooms, 10);
        if (!Number.isNaN(parsedBeds)) {
          query.bedrooms = parsedBeds;
        }
      }
    }

    const minPrice = req.query.minPrice;
    const maxPrice = req.query.maxPrice;
    if (minPrice || maxPrice) {
      query.regularPrice = {};
      if (minPrice && !Number.isNaN(Number(minPrice))) {
        query.regularPrice.$gte = Number(minPrice);
      }
      if (maxPrice && !Number.isNaN(Number(maxPrice))) {
        query.regularPrice.$lte = Number(maxPrice);
      }
      if (Object.keys(query.regularPrice).length === 0) {
        delete query.regularPrice;
      }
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
