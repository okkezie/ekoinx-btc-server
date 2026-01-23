import { Address, Wallet } from '../models';
import * as bitcoin from './bitcoin';
import config from '../config';
import { DERIVATION_PATH, ADDRESS_PURPOSE, MESSAGES } from '../constants';

interface InitResult {
  walletCreated: boolean;
  addressCreated: boolean;
  wallet: Wallet | null;
  address: Address | null;
}

/**
 * Initialize the system with a wallet and initial address if they don't exist.
 * This ensures there's always at least one active address available.
 */
export const initialize = async (): Promise<InitResult> => {
  const result: InitResult = {
    walletCreated: false,
    addressCreated: false,
    wallet: null,
    address: null
  };

  // Check if we have an active address
  const existingAddress = await Address.findOne({ 
    where: { active: true, spent: false } 
  });

  if (existingAddress) {
    result.address = existingAddress;
    const wallet = await Wallet.findByPk(existingAddress.walletId);
    result.wallet = wallet;
    return result;
  }

  // Check if we have a wallet
  let wallet = await Wallet.findOne({ where: { name: config.wallet.name } });

  if (!wallet) {
    // Create wallet using mnemonic
    if (!config.wallet.mnemonic) {
      console.warn(MESSAGES.NO_MNEMONIC);
      return result;
    }

    // Generate xpub from mnemonic (simplified - using hash for demo)
    const xpub = bitcoin.generateXpub();

    wallet = await Wallet.create({
      name: config.wallet.name,
      hd: true,
      xpub: xpub,
      xpriv: null, // Never store xpriv in production
      wif: null,
      addresses: 0,
      remarks: `Created automatically on ${new Date().toISOString()}`
    });

    result.walletCreated = true;
    result.wallet = wallet;
    console.log(`Created wallet: ${wallet.name} (ID: ${wallet.id})`);
  } else {
    result.wallet = wallet;
  }

  // Create initial address
  const rootAddress = bitcoin.generateRootAddress();
  
  const address = await Address.create({
    walletId: wallet.id,
    indx: 0,
    path: DERIVATION_PATH.ROOT,
    addy: rootAddress,
    hardened: false,
    spent: false,
    active: true,
    balance: config.wallet.startingBalance,
    prevAddy: null,
    nextAddy: null,
    spentOn: null,
    purpose: ADDRESS_PURPOSE.OUT,
    remarks: `Initial address created on ${new Date().toISOString()}`
  });

  // Update wallet address count
  await wallet.increment('addresses', { by: 1 });

  result.addressCreated = true;
  result.address = address;
  console.log(`Created initial address: ${address.addy} with balance: ${config.wallet.startingBalance}`);

  return result;
};

/**
 * Check if the system is properly initialized
 */
export const isInitialized = async (): Promise<boolean> => {
  const activeAddress = await Address.findOne({ 
    where: { active: true, spent: false } 
  });
  return activeAddress !== null;
};