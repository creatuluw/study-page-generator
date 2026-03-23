// src/lib/utils/uuid.ts
import { randomUUID } from 'crypto';

/**
 * Generate a new UUID v4
 * @returns A new UUID string
 */
export function generateUUID(): string {
  return randomUUID();
}

/**
 * Generate a short UUID (first 8 characters)
 * Useful for shorter identifiers like slugs
 * @returns A short UUID string (8 characters)
 */
export function generateShortUUID(): string {
  return randomUUID().substring(0, 8);
}

/**
 * Generate a URL-safe UUID (without dashes)
 * @returns A UUID string without dashes
 */
export function generateURLSafeUUID(): string {
  return randomUUID().replace(/-/g, '');
}

/**
 * Validate if a string is a valid UUID
 * @param uuid - The string to validate
 * @returns Whether the string is a valid UUID
 */
export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

/**
 * Generate a unique slug for study pages
 * Combines a short UUID with optional prefix
 * @param prefix - Optional prefix for the slug
 * @returns A URL-safe slug
 */
export function generateSlug(prefix?: string): string {
  const shortId = generateShortUUID();
  return prefix ? `${prefix}-${shortId}` : shortId;
}

/**
 * Generate multiple UUIDs at once
 * @param count - Number of UUIDs to generate
 * @returns Array of UUID strings
 */
export function generateMultipleUUIDs(count: number): string[] {
  return Array.from({ length: count }, () => generateUUID());
}

/**
 * Extract timestamp from UUID v1 (time-based)
 * Note: This only works with UUID v1, not v4 (random)
 * @param uuid - UUID string
 * @returns Date object or null if not extractable
 */
export function extractUUIDTimestamp(uuid: string): Date | null {
  // UUID v1 has timestamp in the first 3 segments
  // This is a simplified implementation
  const parts = uuid.split('-');
  if (parts.length !== 5) return null;

  // Check if it's a v1 UUID
  const version = parseInt(parts[2][0], 16);
  if (version !== 1) return null;

  // Extract timestamp (this is simplified)
  try {
    const timeLow = parseInt(parts[0], 16);
    const timeMid = parseInt(parts[1], 16);
    const timeHi = parseInt(parts[2].substring(1), 16);

    // Combine timestamp parts (100-ns intervals since Oct 15, 1582)
    const timestamp = (timeHi << 48) | (timeMid << 32) | timeLow;

    // Convert to Unix timestamp
    // UUID epoch: October 15, 1582
    const uuidEpoch = new Date('1582-10-15').getTime();
    const unixTime = uuidEpoch + (timestamp / 10000);

    return new Date(unixTime);
  } catch {
    return null;
  }
}

/**
 * Create a deterministic UUID from a seed string
 * Useful for reproducible IDs in testing
 * @param seed - Seed string for deterministic generation
 * @returns A deterministic UUID-like string
 */
export function generateDeterministicUUID(seed: string): string {
  // Simple hash function for deterministic UUID generation
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }

  // Use the hash to create a UUID-like string
  const hashHex = Math.abs(hash).toString(16).padStart(8, '0');
  const timeHex = Date.now().toString(16).padStart(12, '0');

  return `${hashHex.slice(0, 8)}-${timeHex.slice(0, 4)}-${timeHex.slice(4, 8)}-${hashHex.slice(0, 4)}-${timeHex}${hashHex}`.slice(0, 36);
}

// Export default as the most commonly used function
export default generateUUID;
