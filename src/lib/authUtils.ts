import CryptoJS from 'crypto-js';

const STORAGE_KEY = 'auron_encrypted_data';

export const encryptData = (data: any, key: string): string => {
  return CryptoJS.AES.encrypt(JSON.stringify(data), key).toString();
};

export const decryptData = (ciphertext: string, key: string): any => {
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, key);
    const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    return decryptedData;
  } catch (error) {
    return null; // Decryption failed (wrong password or corrupted data)
  }
};

export const saveEncryptedState = (state: any, key: string) => {
  const ciphertext = encryptData(state, key);
  localStorage.setItem(STORAGE_KEY, ciphertext);
};

export const loadEncryptedState = (key: string): any => {
  const ciphertext = localStorage.getItem(STORAGE_KEY);
  if (!ciphertext) return null;
  return decryptData(ciphertext, key);
};

// Also store password hashes to verify login
const HASH_KEY = 'auron_auth_hashes';

export const setPasswords = (mainPin: string, recoveryPin: string) => {
  const hashes = {
    main: CryptoJS.SHA256(mainPin).toString(),
    recovery: CryptoJS.SHA256(recoveryPin).toString(),
  };
  localStorage.setItem(HASH_KEY, JSON.stringify(hashes));
};

export const verifyPassword = (pin: string): 'MAIN' | 'RECOVERY' | false => {
  const hashesStr = localStorage.getItem(HASH_KEY);
  if (!hashesStr) return false;
  
  const hashes = JSON.parse(hashesStr);
  const inputHash = CryptoJS.SHA256(pin).toString();
  
  if (inputHash === hashes.main) return 'MAIN';
  if (inputHash === hashes.recovery) return 'RECOVERY';
  return false;
};

export const hasPasswordsSet = (): boolean => {
  return !!localStorage.getItem(HASH_KEY);
};
