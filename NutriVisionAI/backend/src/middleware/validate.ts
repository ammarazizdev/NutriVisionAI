import type {Request, RequestHandler} from 'express';
import type {z} from 'zod';

interface Schemas {
  body?: z.ZodType;
  query?: z.ZodType;
  params?: z.ZodType;
}

/**
 * Validates and coerces request parts. Parsed values are stored on
 * `req.valid` (Express 5 makes `req.query` read-only).
 */
export function validate(schemas: Schemas): RequestHandler {
  return (req, _res, next) => {
    const valid: Record<string, unknown> = {};
    for (const key of ['params', 'query', 'body'] as const) {
      const schema = schemas[key];
      if (schema) valid[key] = schema.parse(req[key] ?? {});
    }
    req.valid = valid;
    next();
  };
}

/** Typed accessor for validated input inside controllers. */
export function input<T extends z.ZodType>(req: Request, part: 'body' | 'query' | 'params', _schema: T): z.infer<T> {
  return (req.valid?.[part] ?? {}) as z.infer<T>;
}
