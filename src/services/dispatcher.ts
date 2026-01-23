import * as addressService from './address';
import * as transactionService from './transaction';
import * as bitcoin from './bitcoin';
import { Address, Request } from '../models';
import { STATUS, MESSAGES, DERIVATION_PATH } from '../constants';

interface DispatchResult {
  message?: string;
  tx?: { hash: string };
  [key: string]: unknown;
}

export const dispatch = async (): Promise<DispatchResult> => {
  const pendingRequests = await transactionService.getPendingBatch();

  if (!pendingRequests?.length) {
    return { message: MESSAGES.NO_PENDING_TRANSACTIONS };
  }

  const currentAddress = await addressService.getCurrent();
  if (!currentAddress) {
    return { message: MESSAGES.NO_ACTIVE_ADDRESS };
  }

  const totalAmount = pendingRequests.reduce((sum: number, r: Request) => sum + r.value, 0);

  if ((currentAddress.balance || 0) <= totalAmount) {
    return { message: MESSAGES.INSUFFICIENT_BALANCE };
  }

  return await processTransaction(currentAddress, pendingRequests, totalAmount);
};

const processTransaction = async (
  currentAddress: Address,
  requests: Request[],
  totalAmount: number
): Promise<DispatchResult> => {
  const newAddress = bitcoin.generateAddress({
    indx: currentAddress.indx,
    addy: currentAddress.addy
  });

  if (!newAddress) {
    return { message: MESSAGES.FAILED_GENERATE_ADDRESS };
  }

  await addressService.create({
    walletId: currentAddress.walletId,
    addy: newAddress,
    path: `${DERIVATION_PATH.TEMPLATE}${currentAddress.indx + 1}`,
    hardened: false,
    spent: false,
    active: false,
    balance: 0,
    prevAddy: currentAddress.addy,
    indx: currentAddress.indx + 1
  });

  const fee = await bitcoin.calculateFee(1, requests.length + 1);
  const change = Math.max(0, (currentAddress.balance || 0) - totalAmount - fee);

  const { tx, response } = await bitcoin.processTransaction(
    newAddress,
    { indx: currentAddress.indx, addy: currentAddress.addy },
    requests.map(r => ({ addy: r.addy, value: r.value })),
    totalAmount,
    change
  );

  // Save transaction
  await transactionService.saveTransaction({
    addys: requests.map(r => r.addy).join(',') + ',' + newAddress,
    value: totalAmount,
    hash: tx.getId(),
    hex: tx.toHex(),
    status: STATUS.PUSHED
  });

  // Update old address
  await addressService.update({
    balance: 0,
    active: false,
    spent: true,
    nextAddy: newAddress,
    spentOn: new Date()
  }, { id: currentAddress.id });

  // Set new current address
  await addressService.setCurrent(newAddress, change, currentAddress.addy);

  // Update requests
  const txHash = response?.tx?.hash || tx.getId();
  for (const request of requests) {
    await transactionService.updateRequest(
      { status: STATUS.PUSHED, hash: txHash },
      { id: request.id }
    );
  }

  return response;
};