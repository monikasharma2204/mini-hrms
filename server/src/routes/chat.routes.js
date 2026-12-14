import { Router } from 'express';
import { chatController } from '../controllers/chat.controller.js';
import { authenticate, verifyCsrf } from '../middleware/auth.js';
import { chatLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import { chatSchema } from '../validators/chat.validator.js';

const router = Router();
router.post('/', authenticate, verifyCsrf, chatLimiter, validate(chatSchema), chatController.send);
export default router;
