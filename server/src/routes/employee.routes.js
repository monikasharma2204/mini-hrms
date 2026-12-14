import { Router } from 'express';
import { employeeController } from '../controllers/employee.controller.js';
import { authenticate, authorize, verifyCsrf } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParams } from '../validators/common.js';
import {
  createEmployeeSchema,
  listEmployeesQuery,
  statusSchema,
  updateEmployeeSchema,
} from '../validators/employee.validator.js';

const router = Router();
router.use(authenticate, verifyCsrf, authorize('ADMIN'));

router.get('/', validate(listEmployeesQuery, 'query'), employeeController.list);
router.get('/options', employeeController.options);
router.get('/:id', validate(idParams, 'params'), employeeController.get);
router.post('/', validate(createEmployeeSchema), employeeController.create);
router.patch('/:id', validate(idParams, 'params'), validate(updateEmployeeSchema), employeeController.update);
router.patch('/:id/status', validate(idParams, 'params'), validate(statusSchema), employeeController.setStatus);
router.delete('/:id', validate(idParams, 'params'), employeeController.archive);
export default router;
