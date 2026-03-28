
import express from 'express';
import { trackingController } from '../controllers/trackingController.js';

const router = express.Router();

router.get("/track", trackingController);

export default router;