import crypto from 'crypto';

const ENCRYPTION_METHOD = 'AES-256-CBC';

export const encrypt = (plainText: string, key: string): string => {
  const iv = key.substr(0, 16);
  const encryptor = crypto.createCipheriv(ENCRYPTION_METHOD, key, iv);
  return encryptor.update(plainText, 'utf8', 'base64') + encryptor.final('base64');
};

export const decrypt = (encryptedMessage: string, key: string): string => {
  const iv = key.substr(0, 16);
  const decryptor = crypto.createDecipheriv(ENCRYPTION_METHOD, key, iv);
  return decryptor.update(encryptedMessage, 'base64', 'utf8') + decryptor.final('utf8');
};