import crypto from 'crypto';
import fetch from 'node-fetch';
import config from '../config';

interface CurrentAddress {
  indx: number;
  addy: string;
  walletId?: number;
  balance?: number;
}

interface UnspentOutput {
  tx_hash: string;
  tx_output_n: number;
  value: number;
}

interface TransactionOutput {
  addy: string;
  value: number;
}

interface BuiltTransaction {
  toHex: () => string;
  getId: () => string;
}

interface BroadcastResponse {
  tx?: { hash: string };
  [key: string]: unknown;
}

const { apiUrl, apiToken, feeApiUrl, defaultFeePerByte } = config.blockchain;
const { mnemonic } = config.wallet;

export const satoshiToBTC = (value: number): number => value * 0.00000001;

const deriveAddress = (index: number): { address: string; keyPair: { privateKey: string } } => {
  const hash = crypto.createHash('sha256')
    .update(mnemonic + index.toString())
    .digest('hex');
  return {
    address: 'addr_' + hash.substring(0, 32),
    keyPair: { privateKey: hash }
  };
};

export const generateAddress = (currentAddress: CurrentAddress | null): string | null => {
  if (!currentAddress) return null;
  const newIndex = currentAddress.indx + 1;
  return deriveAddress(newIndex).address;
};

export const generateRootAddress = (): string => {
  return deriveAddress(0).address;
};

export const generateXpub = (): string => {
  // Generate xpub from mnemonic (simplified - using hash for demo)
  // In production, use proper BIP39/BIP32 derivation
  const hash = crypto.createHash('sha256')
    .update(mnemonic + 'xpub')
    .digest('hex');
  return 'xpub_' + hash.substring(0, 64);
};

export const getUnspent = async (address: string): Promise<UnspentOutput[]> => {
  const url = `${apiUrl}/addrs/${address}?unspentOnly=true&token=${apiToken}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to get unspent outputs');

    const json = await response.json() as { txrefs?: UnspentOutput[] };
    if (json?.txrefs) {
      return json.txrefs;
    }
    throw new Error('No unspent outputs found');
  } catch (err) {
    console.error('getUnspent error:', (err as Error).message);
    throw err;
  }
};

const getFeePerByte = async (): Promise<number> => {
  try {
    const response = await fetch(feeApiUrl);
    if (!response.ok) return defaultFeePerByte;

    const data = await response.json() as { hourFee?: number };
    return data?.hourFee || defaultFeePerByte;
  } catch {
    return defaultFeePerByte;
  }
};

export const calculateFee = async (inputs: number, outputs: number): Promise<number> => {
  const feePerByte = await getFeePerByte();
  const bytes = (inputs * 180) + (outputs * 34) + 10 + inputs;
  return feePerByte * bytes;
};

const buildTransaction = (
  outputs: TransactionOutput[],
  changeAddress: string,
  changeAmount: number,
  unspent: UnspentOutput[],
  _key: { privateKey: string }
): BuiltTransaction => {
  const txData = {
    inputs: unspent.map(u => ({ txHash: u.tx_hash, outputIndex: u.tx_output_n })),
    outputs: outputs.map(o => ({ address: o.addy, value: o.value }))
  };

  if (changeAmount > 0) {
    (txData.outputs as Array<{ address: string; value: number }>).push({ address: changeAddress, value: changeAmount });
  }

  const txHex = Buffer.from(JSON.stringify(txData)).toString('hex');
  return {
    toHex: () => txHex,
    getId: () => crypto.createHash('sha256').update(txHex).digest('hex')
  };
};

const broadcast = async (tx: BuiltTransaction): Promise<BroadcastResponse> => {
  const url = `${apiUrl}/txs/push?token=${apiToken}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tx: tx.toHex() })
    });

    if (!response.ok) throw new Error('Broadcast failed');
    return await response.json() as BroadcastResponse;
  } catch (err) {
    console.error('Broadcast error:', (err as Error).message);
    throw err;
  }
};

export const processTransaction = async (
  newAddress: string,
  currentAddress: CurrentAddress,
  requests: TransactionOutput[],
  _totalAmount: number,
  change: number
): Promise<{ tx: BuiltTransaction; response: BroadcastResponse }> => {
  const unspent = await getUnspent(currentAddress.addy);
  const key = deriveAddress(currentAddress.indx).keyPair;
  const tx = buildTransaction(requests, newAddress, change, unspent, key);
  const response = await broadcast(tx);
  return { tx, response };
};