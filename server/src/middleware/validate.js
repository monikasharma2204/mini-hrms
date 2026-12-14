import { ApiError } from '../utils/ApiError.js';

/**
 * Validates and whitelists req[source] with a Zod schema. Unknown keys are stripped,
 * values are coerced/trimmed, and the parsed result replaces the raw input, so controllers
 * only ever see known, typed fields (this is our DTO layer).
 */
export const validate =
  (schema, source = 'body') =>
  (req, _res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const details = result.error.issues.map((i) => ({ field: i.path.join('.') || source, message: i.message }));
      return next(ApiError.badRequest(details[0]?.message || 'Validation failed', details));
    }
    req[source] = result.data;
    next();
  };
