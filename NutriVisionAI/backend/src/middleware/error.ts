import type {ErrorRequestHandler, RequestHandler} from 'express';
import mongoose from 'mongoose';
import {ZodError} from 'zod';
import {logger} from '../lib/logger.js';
import {AppError} from '../utils/AppError.js';

/** Consistent error envelope: { error: { code, message, details?, requestId } } */
interface ErrorBody {
  error: {code: string; message: string; details?: unknown; requestId?: string};
}

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new AppError(404, 'ROUTE_NOT_FOUND', `Route ${req.method} ${req.path} not found`));
};

function normalize(err: unknown): AppError {
  if (err instanceof AppError) return err;

  if (err instanceof ZodError) {
    return new AppError(
      400,
      'VALIDATION_ERROR',
      'Request validation failed',
      err.issues.map(i => ({path: i.path.join('.'), message: i.message})),
    );
  }

  if (err instanceof mongoose.Error.ValidationError) {
    return new AppError(
      400,
      'VALIDATION_ERROR',
      'Data validation failed',
      Object.values(err.errors).map(e => ({path: e.path, message: e.message})),
    );
  }

  if (err instanceof mongoose.Error.CastError) {
    return new AppError(400, 'INVALID_ID', `Invalid value for ${err.path}`);
  }

  // Duplicate key
  if (typeof err === 'object' && err && (err as {code?: number}).code === 11000) {
    const fields = Object.keys((err as {keyValue?: object}).keyValue ?? {});
    return new AppError(409, 'DUPLICATE', `Already exists: ${fields.join(', ') || 'record'}`);
  }

  // Malformed JSON body from express.json()
  if (typeof err === 'object' && err && (err as {type?: string}).type === 'entity.parse.failed') {
    return new AppError(400, 'INVALID_JSON', 'Request body is not valid JSON');
  }
  if (typeof err === 'object' && err && (err as {type?: string}).type === 'entity.too.large') {
    return new AppError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large');
  }

  return new AppError(500, 'INTERNAL_ERROR', 'Something went wrong');
}

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  const appErr = normalize(err);
  const requestId = String(req.id ?? '');

  if (appErr.status >= 500) {
    logger.error({err, requestId, path: req.path}, 'Unhandled error');
  }

  const body: ErrorBody = {
    error: {
      code: appErr.code,
      message: appErr.message,
      ...(appErr.details !== undefined ? {details: appErr.details} : {}),
      ...(requestId ? {requestId} : {}),
    },
  };
  res.status(appErr.status).json(body);
};
