import { Request, Response, NextFunction } from 'express';
import { ZodType, ZodError } from 'zod';
export {
  validateRegistration,
  validateLogin,
  validateEvent,
} from './legacyValidate.middleware';

export interface FormattedZodError {
  field: string;
  message: string;
}

/**
 * Formats Zod validation issues into an array of structured field-message objects.
 */
export const formatZodIssues = (error: ZodError): FormattedZodError[] => {
  return error.issues.map((issue) => ({
    field: issue.path.join('.') || 'body',
    message: issue.message,
  }));
};

function sendValidationErrors(
  res: Response,
  errors: FormattedZodError[],
  fallbackMessage: string
): void {
  res.status(400).json({
    success: false,
    message: errors[0]?.message || fallbackMessage,
    error: 'VALIDATION_ERROR',
    errors,
  });
}

function assignRequestField(req: Request, key: 'body' | 'query' | 'params', value: any): void {
  if (key === 'body') {
    req.body = value;
    return;
  }
  try {
    Object.defineProperty(req, key, {
      value,
      writable: true,
      configurable: true,
      enumerable: true,
    });
  } catch {
    (req as any)[key] = value;
  }
}

function createSingleValidator(key: 'body' | 'query' | 'params', fallbackMessage: string) {
  return (schema: ZodType<any>) => {
    return (req: Request, res: Response, next: NextFunction): void => {
      const result = schema.safeParse(req[key]);
      if (!result.success) {
        sendValidationErrors(res, formatZodIssues(result.error), fallbackMessage);
        return;
      }
      assignRequestField(req, key, result.data);
      next();
    };
  };
}

/**
 * Middleware factory that validates req.body against a Zod schema.
 */
export const validateBody = createSingleValidator('body', 'Validation failed.');

/**
 * Middleware factory that validates req.query against a Zod schema.
 */
export const validateQuery = createSingleValidator('query', 'Invalid query parameters.');

/**
 * Middleware factory that validates req.params against a Zod schema.
 */
export const validateParams = createSingleValidator('params', 'Invalid path parameters.');

/**
 * Middleware factory that validates any combination of body, query, and params.
 */
export const validateRequest = (schemas: {
  body?: ZodType<any>;
  query?: ZodType<any>;
  params?: ZodType<any>;
}) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const allErrors: FormattedZodError[] = [];

    for (const key of ['body', 'query', 'params'] as const) {
      const schema = schemas[key];
      if (!schema) continue;
      const result = schema.safeParse(req[key]);
      if (!result.success) {
        allErrors.push(...formatZodIssues(result.error));
      } else {
        assignRequestField(req, key, result.data);
      }
    }

    if (allErrors.length > 0) {
      sendValidationErrors(res, allErrors, 'Validation failed.');
      return;
    }

    next();
  };
};
