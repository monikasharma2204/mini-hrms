import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import { loginSchema } from '../validators/auth.validator.js';

const router = Router();
router.post('/login', loginLimiter, validate(loginSchema), authController.login);
router.post('/logout', authController.logout);
// No cookie at all = simply not signed in (200, user null) so the SPA's startup check doesn't log a 401.
// A present-but-invalid/expired token still gets a 401 from authenticate.
router.get('/me', authController.anonymousIfNoCookie, authenticate, authController.me);
export default router;
