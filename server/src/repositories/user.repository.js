import { User } from '../models/index.js';

export const userRepository = {
  findById: (id) => User.findById(id),
  findByEmailWithPassword: (email) => User.findOne({ email: email.toLowerCase() }).select('+password'),
  existsByEmail: (email, excludeId) =>
    User.exists({ email: email.toLowerCase(), ...(excludeId && { _id: { $ne: excludeId } }) }),
  create: (data) => User.create(data),
  updateById: (id, update) => User.findByIdAndUpdate(id, update, { new: true, runValidators: true }),
  deleteById: (id) => User.findByIdAndDelete(id),
};
