import express from 'express';
import { getShopProfile, upsertShopProfile } from '../controllers/shopProfileController.js';

const router = express.Router();

router.route('/').get(getShopProfile).put(upsertShopProfile);

export default router;
