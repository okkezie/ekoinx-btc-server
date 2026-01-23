import { encrypt } from '../utils/crypto';

interface TokenData {
  value: number | string;
  addy: string;
  userId: string;
  email: string;
}

export const generate = (data: TokenData): string => {
  const payload = String(data.value) + data.addy + data.userId + data.email;
  const key = data.addy.substr(0, 32);
  return encrypt(payload, key);
};

export const verify = (token: string, data: TokenData): boolean => {
  const expectedToken = generate(data);
  return token === expectedToken;
};