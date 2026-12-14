import { Router } from 'express';
import { attendanceController } from '../controllers/attendance.controller.js';
import { authenticate, authorize, verifyCsrf } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  dailyQuery,
  listAttendanceQuery,
  markAttendanceSchema,
  updateAttendanceSchema,
} from '../validators/attendance.validator.js';
import { idParams } from '../validators/common.js';

const router = Router();
router.use(authenticate, verifyCsrf);

router.get('/me', authorize('EMPLOYEE'), validate(listAttendanceQuery, 'query'), attendanceController.mine);
router.get('/daily', authorize('ADMIN'), validate(dailyQuery, 'query'), attendanceController.daily);
router.get('/', authorize('ADMIN'), validate(listAttendanceQuery, 'query'), attendanceController.list);
router.post('/', authorize('ADMIN'), validate(markAttendanceSchema), attendanceController.mark);
router.patch(
  '/:id',
  authorize('ADMIN'),
  validate(idParams, 'params'),
  validate(updateAttendanceSchema),
  attendanceController.update,
);
export default router;
