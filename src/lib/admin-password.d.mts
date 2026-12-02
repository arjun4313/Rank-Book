export function hashAdminPassword(password: string): Promise<string>;
export function verifyAdminPassword(password: string, passwordHash: string): Promise<boolean>;
