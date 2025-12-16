import * as speakeasy from 'speakeasy';

export function generateSecret(): string {
  const secret = speakeasy.generateSecret({
    name: 'Warehouse Management System',
    issuer: 'WarehouseApp',
  });
  return secret.base32;
}

export function verifyToken(secret: string, token: string): boolean {
  return speakeasy.totp.verify({
    secret: secret,
    encoding: 'base32',
    token: token,
    window: 2, // Allow tokens from previous and next time window
  });
}