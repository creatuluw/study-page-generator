// src/lib/utils/slugify.ts

/**
 * Converts a string to a URL-friendly slug
 * @param text - The text to convert to a slug
 * @returns A URL-safe slug string
 */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    // Replace spaces with hyphens
    .replace(/\s+/g, '-')
    // Remove special characters
    .replace(/[^\w\-]+/g, '')
    // Replace multiple hyphens with single hyphen
    .replace(/\-\-+/g, '-')
    // Remove leading and trailing hyphens
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

/**
 * Generates a unique slug with a random suffix
 * @param text - The base text for the slug
 * @param suffixLength - Length of the random suffix (default: 6)
 * @returns A unique slug with random suffix
 */
export function generateUniqueSlug(text: string, suffixLength: number = 6): string {
  const baseSlug = slugify(text);
  const suffix = generateRandomString(suffixLength);
  return `${baseSlug}-${suffix}`;
}

/**
 * Generates a random string of specified length
 * @param length - Length of the string to generate
 * @returns A random alphanumeric string
 */
export function generateRandomString(length: number = 8): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Validates if a slug is properly formatted
 * @param slug - The slug to validate
 * @returns Whether the slug is valid
 */
export function isValidSlug(slug: string): boolean {
  const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  return slugPattern.test(slug);
}

/**
 * Creates a slug from a title with optional uniqueness check
 * @param title - The title to convert
 * @param existingSlugs - Set of existing slugs to check against
 * @returns A unique slug
 */
export function createSlug(
  title: string,
  existingSlugs: Set<string> = new Set()
): string {
  let slug = slugify(title);
  let counter = 1;

  // If slug exists, append a number
  while (existingSlugs.has(slug)) {
    slug = `${slugify(title)}-${counter}`;
    counter++;
  }

  return slug;
}

/**
 * Extracts a readable title from a slug
 * @param slug - The slug to convert
 * @returns A human-readable title
 */
export function slugToTitle(slug: string): string {
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default slugify;
