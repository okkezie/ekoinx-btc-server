import { ApiResponse, TransactionData } from '../types';
import { STATUS, RESPONSE_STATUS, RESPONSE_CODE } from '../constants';

export const PENDING = STATUS.PENDING;

export const success = <T>(description: string, data: T | null = null): ApiResponse<T> => ({
  code: RESPONSE_CODE.SUCCESS,
  status: RESPONSE_STATUS.SUCCESS,
  description,
  data
});

export const error = <T>(description: string, data: T | null = null): ApiResponse<T> => ({
  code: RESPONSE_CODE.ERROR,
  status: RESPONSE_STATUS.FAILED,
  description,
  data
});

export const validateTransactionData = (data: Partial<TransactionData>): boolean => {
  return (
    typeof data.value !== 'undefined' &&
    typeof data.addy !== 'undefined' &&
    typeof data.userId !== 'undefined' &&
    typeof data.email !== 'undefined'
  );
};

export const twoDigits = (d: number): string => {
  if (0 <= d && d < 10) return '0' + d.toString();
  if (-10 < d && d < 0) return '-0' + (-1 * d).toString();
  return d.toString();
};

export const formatDate = (date: Date): string => {
  return (
    date.getUTCFullYear() +
    '-' + twoDigits(1 + date.getUTCMonth()) +
    '-' + twoDigits(date.getUTCDate()) +
    ' ' + twoDigits(date.getUTCHours()) +
    ':' + twoDigits(date.getUTCMinutes()) +
    ':' + twoDigits(date.getUTCSeconds())
  );
};