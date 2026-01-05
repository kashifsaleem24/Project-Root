export const ADMIN_USERNAME = 'admin';
export const ADMIN_PASSWORD = 'admin@091';

export function getJwtConfig() {
  const secret = process.env.JWT_SECRET || 'dev-secret-change-me';
  const expiresIn = process.env.JWT_EXPIRES_IN || '1d';
  return { secret, expiresIn };
}
