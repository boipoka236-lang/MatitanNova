import { Router } from 'express';
import { getServiceBySlug, listPublicServices } from '../controllers/serviceController.js';

const router = Router();
router.get('/', listPublicServices);
router.get('/:slug', getServiceBySlug);

export default router;
