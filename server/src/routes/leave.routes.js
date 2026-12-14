import { Router } from 'express';
import { leaveController } from '../controllers/leave.controller.js';
import { authenticate, authorize, verifyCsrf } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParams } from '../validators/common.js';
import { applyLeaveSchema, listLeavesQuery, reviewLeaveSchema } from '../validators/leave.validator.js';

const router = Router();
router.use(authenticate, verifyCsrf);

router.get('/', validate(listLeavesQuery, 'query'), leaveController.list); // scoped by role in the service
router.get('/:id', validate(idParams, 'params'), leaveController.get);
router.post('/', authorize('EMPLOYEE'), validate(applyLeaveSchema), leaveController.apply);
router.patch(
  '/:id/review',
  authorize('ADMIN'),
  validate(idParams, 'params'),
  validate(reviewLeaveSchema),
  leaveController.review,
);
export default router;
