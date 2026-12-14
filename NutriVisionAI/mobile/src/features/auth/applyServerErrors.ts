import type {FieldValues, Path, UseFormSetError} from 'react-hook-form';
import {ApiError, errorMessage} from '../../services/api/client';

/**
 * Puts server field errors on their inputs; returns a message for the form
 * banner when the error isn't tied to a known field.
 */
export function applyServerErrors<T extends FieldValues>(
  e: unknown,
  setError: UseFormSetError<T>,
  fields: ReadonlyArray<Path<T>>,
): string | null {
  if (e instanceof ApiError && e.code === 'VALIDATION_ERROR') {
    const errs = e.fieldErrors();
    let placed = false;
    for (const f of fields) {
      if (errs[f]) {
        setError(f, {type: 'server', message: errs[f]});
        placed = true;
      }
    }
    if (placed) return null;
  }
  return errorMessage(e);
}
