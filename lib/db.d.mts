export const databasePath: string;
export function migrate(): void;
export function transaction<T>(fn: () => T): T;
export function get(sql: string, ...args: (string | number | bigint | Uint8Array | null)[]): any;
export function all(sql: string, ...args: (string | number | bigint | Uint8Array | null)[]): any[];
export function run(sql: string, ...args: (string | number | bigint | Uint8Array | null)[]): {lastInsertRowid: number | bigint; changes: number | bigint};
export function slugify(value: string): string;
export function verify(password: string, stored: string): boolean;
export function passwordHash(password: string): string;
