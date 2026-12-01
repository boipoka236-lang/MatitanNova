import { Router } from 'express';
import { getProjectBySlug, listPublicProjects } from '../controllers/projectController.js';

const router = Router();
router.get('/', listPublicProjects);
router.get('/:slug', getProjectBySlug);

export default router;
