import { Sequelize } from 'sequelize';
import config from '../config';
import { Address, initAddress } from './address';
import { Request, initRequest } from './request';
import { Transaction, initTransaction } from './transaction';
import { Wallet, initWallet } from './wallet';

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: config.database.storage,
  logging: config.database.logging,
  pool: config.database.pool
});

// Initialize models
initAddress(sequelize);
initRequest(sequelize);
initTransaction(sequelize);
initWallet(sequelize);

// Define relationships
Address.belongsTo(Wallet, { foreignKey: 'walletId', as: 'wallet' });
Wallet.hasMany(Address, { foreignKey: 'walletId', as: 'walletAddresses' });

const init = async (): Promise<void> => {
  await sequelize.authenticate();
  await sequelize.sync();
};

export { sequelize, Address, Request, Transaction, Wallet, init };