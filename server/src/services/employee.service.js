import { employeeRepository } from '../repositories/employee.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { EMPLOYMENT_STATUS, ROLES } from '../utils/constants.js';
import { toDateOnly, today } from '../utils/date.js';
import { escapeRegex, pageMeta, paginate } from '../utils/pagination.js';
import { hashPassword } from './auth.service.js';

async function nextEmployeeId() {
  const last = await employeeRepository.findLastEmployeeId();
  const n = last ? Number(last.employeeId.split('-')[1]) + 1 : 1;
  return `EMP-${String(n).padStart(4, '0')}`;
}

async function assertEmailAvailable(email, { employeeId, userId } = {}) {
  const [userTaken, employeeTaken] = await Promise.all([
    userRepository.existsByEmail(email, userId),
    employeeRepository.existsByEmail(email, employeeId),
  ]);
  if (userTaken || employeeTaken) throw ApiError.conflict('An account with this email already exists');
}

function assertJoiningDate(joiningDate) {
  if (toDateOnly(joiningDate) > today()) throw ApiError.badRequest('Joining date cannot be in the future');
}

export const employeeService = {
  async list(query) {
    const { search, department, status } = query;
    const filter = {};
    if (department) filter.department = department;
    if (status && status !== 'ALL') filter.employmentStatus = status;
    else if (!status) filter.employmentStatus = { $ne: EMPLOYMENT_STATUS.ARCHIVED };
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ fullName: rx }, { email: rx }, { employeeId: rx }, { designation: rx }];
    }
    const page = paginate(query);
    const { items, total } = await employeeRepository.list(filter, page);
    return { items, pagination: pageMeta(page, total) };
  },

  listOptions: () => employeeRepository.findOptions({ employmentStatus: EMPLOYMENT_STATUS.ACTIVE }),

  async getById(id) {
    const employee = await employeeRepository.findById(id);
    if (!employee) throw ApiError.notFound('Employee not found');
    return employee;
  },

  async getByUserId(userId) {
    const employee = await employeeRepository.findByUserId(userId);
    if (!employee) throw ApiError.notFound('No employee profile is linked to this account');
    return employee;
  },

  /**
   * Creates the login account and the employee profile together. MongoDB standalone servers
   * do not support multi-document transactions, so if the profile insert fails we remove the
   * user we just created (compensating action) to keep both collections consistent.
   */
  async create(data) {
    assertJoiningDate(data.joiningDate);
    await assertEmailAvailable(data.email);
    const employeeId = data.employeeId || (await nextEmployeeId());
    if (data.employeeId && (await employeeRepository.existsByEmployeeId(employeeId))) {
      throw ApiError.conflict('Employee ID already exists');
    }

    const user = await userRepository.create({
      name: data.fullName,
      email: data.email,
      password: await hashPassword(data.password),
      role: ROLES.EMPLOYEE,
      isActive: true,
    });

    try {
      return await employeeRepository.create({
        userId: user._id,
        employeeId,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        department: data.department,
        designation: data.designation,
        joiningDate: toDateOnly(data.joiningDate),
        employmentStatus: EMPLOYMENT_STATUS.ACTIVE,
      });
    } catch (err) {
      await userRepository.deleteById(user._id);
      throw err;
    }
  },

  async update(id, data) {
    const employee = await this.getById(id);
    if (employee.employmentStatus === EMPLOYMENT_STATUS.ARCHIVED) {
      throw ApiError.badRequest('Archived employees cannot be edited. Restore the employee first.');
    }
    if (data.joiningDate) assertJoiningDate(data.joiningDate);
    if (data.email && data.email !== employee.email) {
      await assertEmailAvailable(data.email, { employeeId: employee._id, userId: employee.userId });
    }

    const update = { ...data, ...(data.joiningDate && { joiningDate: toDateOnly(data.joiningDate) }) };
    const updated = await employeeRepository.updateById(id, update);

    // Keep the linked login account in sync with the profile.
    const userUpdate = {};
    if (data.email) userUpdate.email = data.email;
    if (data.fullName) userUpdate.name = data.fullName;
    if (Object.keys(userUpdate).length) await userRepository.updateById(employee.userId, userUpdate);
    return updated;
  },

  /** ACTIVE <-> INACTIVE. Inactive employees cannot log in. */
  async setStatus(id, status) {
    const employee = await this.getById(id);
    const updated = await employeeRepository.updateById(id, { employmentStatus: status });
    await userRepository.updateById(employee.userId, { isActive: status === EMPLOYMENT_STATUS.ACTIVE });
    return updated;
  },

  /**
   * "Delete" is a soft delete (archive): the login is disabled and the employee is hidden
   * from default lists, but attendance and leave history are preserved for audit/payroll.
   */
  async archive(id) {
    const employee = await this.getById(id);
    if (employee.employmentStatus === EMPLOYMENT_STATUS.ARCHIVED) throw ApiError.conflict('Employee is already archived');
    const updated = await employeeRepository.updateById(id, { employmentStatus: EMPLOYMENT_STATUS.ARCHIVED });
    await userRepository.updateById(employee.userId, { isActive: false });
    return updated;
  },
};
