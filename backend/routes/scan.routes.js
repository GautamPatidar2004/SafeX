import express from 'express';
import { validateScanRequest } from '../validators/url.validator.js';
import { scanUrl } from '../controllers/scan.controller.js';

const router = express.Router();

// Define POST endpoint for URL scanning with input validators applied
router.post('/', validateScanRequest, scanUrl);

export default router;
