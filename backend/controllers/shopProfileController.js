import ShopProfile from '../models/ShopProfile.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

// @desc    Get the shop profile (singleton - returns the first/only doc)
// @route   GET /api/shop-profile
export const getShopProfile = asyncHandler(async (req, res) => {
  const profile = await ShopProfile.findOne().sort({ createdAt: 1 });
  res.status(200).json({ success: true, data: profile || null });
});

// @desc    Create or update the shop profile (upsert singleton)
// @route   PUT /api/shop-profile
export const upsertShopProfile = asyncHandler(async (req, res) => {
  const { shopName, mobileNumber, gstNumber, shopAddress, shopEmail, shopLogo } = req.body;

  if (!shopName || !mobileNumber) {
    throw new ApiError(400, 'shopName and mobileNumber are required');
  }

  let profile = await ShopProfile.findOne().sort({ createdAt: 1 });

  if (profile) {
    profile.shopName = shopName;
    profile.mobileNumber = mobileNumber;
    profile.gstNumber = gstNumber ?? profile.gstNumber;
    profile.shopAddress = shopAddress ?? profile.shopAddress;
    profile.shopEmail = shopEmail ?? profile.shopEmail;
    profile.shopLogo = shopLogo ?? profile.shopLogo;
    profile = await profile.save();
  } else {
    profile = await ShopProfile.create({
      shopName,
      mobileNumber,
      gstNumber,
      shopAddress,
      shopEmail,
      shopLogo,
    });
  }

  res.status(200).json({ success: true, data: profile });
});
