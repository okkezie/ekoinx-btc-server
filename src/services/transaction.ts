import { Request, Transaction } from '../models';
import { PENDING } from '../utils/helpers';
import config from '../config';
import * as tokenService from './token';
import { AUTH } from '../constants';

interface TransactionData {
  value: number | string;
  addy: string;
  userId: string;
  email: string;
  ip?: string;
  ref?: string;
  status?: string;
  remarks?: string;
}

interface TransactionRecord {
  addys: string;
  value: number;
  hash: string;
  hex: string;
  status: string;
}

interface WhereClause {
  id?: number;
}

interface UpdateData {
  status?: string;
  hash?: string;
}

export const createRequest = async (token: string, data: TransactionData): Promise<{ success: boolean }> => {
  const cleanToken = token.replace(AUTH.PREFIX, '');

  data.ref = Buffer.from(cleanToken.substr(0, 10) + Date.now()).toString('base64');
  data.status = PENDING;
  data.remarks = `TRANSACTION RECEIVED ${new Date()}`;

  const isValid = tokenService.verify(cleanToken, {
    value: data.value,
    addy: data.addy,
    userId: data.userId,
    email: data.email
  });

  if (!isValid) {
    return { success: false };
  }

  await Request.create({
    addy: data.addy,
    value: typeof data.value === 'string' ? parseFloat(data.value) : data.value,
    userId: data.userId,
    email: data.email,
    status: data.status,
    ip: data.ip || '',
    ref: data.ref,
    remarks: data.remarks
  });
  return { success: true };
};

export const getPendingBatch = async (): Promise<Request[]> => {
  return await Request.findAll({
    where: { status: PENDING },
    limit: config.transaction.batchLimit
  });
};

export const updateRequest = async (data: UpdateData, where: WhereClause): Promise<[number]> => {
  const [affectedCount] = await Request.update(data, { where: { id: where.id } });
  return [affectedCount];
};

export const saveTransaction = async (data: TransactionRecord): Promise<Transaction> => {
  return await Transaction.create(data);
};