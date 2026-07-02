import mongoose from 'mongoose';

const shopProfileSchema = new mongoose.Schema(
  {
    shopName: { type: String, required: true, trim: true },
    mobileNumber: { type: String, required: true, trim: true },
    gstNumber: { type: String, trim: true, default: '' },
    shopAddress: { type: String, trim: true, default: '' },
    shopEmail: { type: String, trim: true, default: '' },
    shopLogo: { type: String, default: '' }, // Base64 data URI
  },
  { timestamps: true }
);

// The app treats this as a singleton document (one shop profile per install).
const ShopProfile = mongoose.model('ShopProfile', shopProfileSchema);

export default ShopProfile;
