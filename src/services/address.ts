import { Address, Wallet } from '../models';
import { WhereOptions } from 'sequelize';

interface AddressData {
  walletId: number;
  indx: number;
  path: string;
  addy: string;
  hardened?: boolean;
  spent?: boolean;
  active?: boolean;
  balance?: number;
  prevAddy?: string | null;
  nextAddy?: string | null;
}

interface AddressUpdateData {
  balance?: number;
  active?: boolean;
  spent?: boolean;
  nextAddy?: string;
  spentOn?: Date;
}

interface WhereClause {
  id?: number;
  addy?: string;
}

export const getActive = async (): Promise<Address[]> => {
  return await Address.findAll({ where: { active: true } });
};

export const getCurrent = async (): Promise<Address | null> => {
  return await Address.findOne({ where: { active: true, spent: false } });
};

export const create = async (data: AddressData): Promise<AddressData> => {
  await Address.create(data);
  return data;
};

export const update = async (data: AddressUpdateData, where: WhereClause): Promise<[number]> => {
  const [affectedCount] = await Address.update(data, { where: where as WhereOptions });
  return [affectedCount];
};

export const setCurrent = async (addy: string, balance: number, prevAddy: string): Promise<Address | null> => {
  const address = await Address.findOne({ where: { addy } });
  if (address) {
    address.spent = false;
    address.active = true;
    address.balance = balance;
    address.prevAddy = prevAddy;
    await address.save();
  }
  return address;
};

export const incrementWalletCount = async (walletId: number): Promise<void> => {
  const wallet = await Wallet.findByPk(walletId);
  if (wallet) {
    await wallet.increment('addresses', { by: 1 });
  }
};