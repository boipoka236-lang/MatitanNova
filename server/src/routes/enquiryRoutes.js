import { Router } from 'express';
import { submitEnquiry } from '../controllers/enquiryController.js';
import { enquiryLimiter } from '../middleware/rateLimiter.js';

const router = Router();
router.post('/', enquiryLimiter, submitEnquiry);

export default router;
