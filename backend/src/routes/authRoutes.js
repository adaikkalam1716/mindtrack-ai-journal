import { Router } from 'express';
import { authValidation, login, me, signup } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/signup', authValidation.signup, signup);
router.post('/login', authValidation.login, login);
router.get('/me', protect, me);

export default router;
