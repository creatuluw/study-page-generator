/**
 * Format utility functions
 * Helper functions for formatting dates, sizes, and other values
 */

/**
 * Format a file size in bytes to a human-readable string
 * @param bytes - The file size in bytes
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted file size string
 */
export function formatFileSize(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

/**
 * Format a date to a human-readable string
 * @param date - The date to format
 * @param options - Intl.DateTimeFormatOptions
 * @returns Formatted date string
 */
export function formatDate(
  date: Date | string | number,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }
): string {
  const d = date instanceof Date ? date : new Date(date);

  if (isNaN(d.getTime())) {
    return 'Invalid date';
  }

  return d.toLocaleDateString('en-US', options);
}

/**
 * Format a date to a relative time string (e.g., "2 hours ago")
 * @param date - The date to format
 * @returns Relative time string
 */
export function formatRelativeTime(date: Date | string | number): string {
  const d = date instanceof Date ? date : new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);
  const diffYears = Math.floor(diffDays / 365);

  if (diffSecs < 60) {
    return 'just now';
  }
  if (diffMins < 60) {
    return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  }
  if (diffHours < 24) {
    return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  }
  if (diffDays < 7) {
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  }
  if (diffWeeks < 4) {
    return `${diffWeeks} week${diffWeeks > 1 ? 's' : ''} ago`;
  }
  if (diffMonths < 12) {
    return `${diffMonths} month${diffMonths > 1 ? 's' : ''} ago`;
  }
  return `${diffYears} year${diffYears > 1 ? 's' : ''} ago`;
}

/**
 * Format a number with thousands separators
 * @param num - The number to format
 * @param locale - The locale to use (default: 'en-US')
 * @returns Formatted number string
 */
export function formatNumber(num: number, locale: string = 'en-US'): string {
  return num.toLocaleString(locale);
}

/**
 * Format a number as a percentage
 * @param value - The value (0-1 or 0-100 based on options)
 * @param decimals - Number of decimal places (default: 0)
 * @param options - Formatting options
 * @returns Formatted percentage string
 */
export function formatPercentage(
  value: number,
  decimals: number = 0,
  options: { inputRange?: '0-1' | '0-100' } = {}
): string {
  const { inputRange = '0-100' } = options;
  const percentage = inputRange === '0-1' ? value * 100 : value;
  return percentage.toFixed(decimals) + '%';
}

/**
 * Format a duration in milliseconds to a human-readable string
 * @param ms - Duration in milliseconds
 * @returns Formatted duration string
 */
export function formatDuration(ms: number): string {
  if (ms < 1000) {
    return `${ms}ms`;
  }
  if (ms < 60000) {
    return `${(ms / 1000).toFixed(1)}s`;
  }
  if (ms < 3600000) {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    return `${mins}m ${secs}s`;
  }
  const hours = Math.floor(ms / 3600000);
  const mins = Math.floor((ms % 3600000) / 60000);
  return `${hours}h ${mins}m`;
}

/**
 * Truncate a string to a maximum length
 * @param str - The string to truncate
 * @param maxLength - Maximum length (default: 100)
 * @param suffix - Suffix to add when truncated (default: '...')
 * @returns Truncated string
 */
export function truncateString(
  str: string,
  maxLength: number = 100,
  suffix: string = '...'
): string {
  if (str.length <= maxLength) {
    return str;
  }
  return str.slice(0, maxLength - suffix.length) + suffix;
}

/**
 * Capitalize the first letter of a string
 * @param str - The string to capitalize
 * @returns Capitalized string
 */
export function capitalize(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Convert a string to title case
 * @param str - The string to convert
 * @returns Title case string
 */
export function toTitleCase(str: string): string {
  if (!str) return str;
  return str
    .toLowerCase()
    .split(' ')
    .map(word => capitalize(word))
    .join(' ');
}

/**
 * Format a MIME type to a human-readable file type
 * @param mimeType - The MIME type
 * @returns Human-readable file type
 */
export function formatMimeType(mimeType: string): string {
  const typeMap: Record<string, string> = {
    'application/pdf': 'PDF Document',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word Document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Excel Spreadsheet',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PowerPoint Presentation',
    'text/plain': 'Text File',
    'text/markdown': 'Markdown File',
    'text/html': 'HTML File',
    'application/json': 'JSON File',
    'image/jpeg': 'JPEG Image',
    'image/png': 'PNG Image',
    'image/gif': 'GIF Image',
    'image/svg+xml': 'SVG Image',
    'video/mp4': 'MP4 Video',
    'audio/mpeg': 'MP3 Audio'
  };

  return typeMap[mimeType] || mimeType;
}

/**
 * Format an upload status to a human-readable string
 * @param status - The upload status
 * @returns Formatted status string
 */
export function formatUploadStatus(status: string): string {
  const statusMap: Record<string, string> = {
    PENDING: 'Pending',
    PROCESSING: 'Processing',
    CONVERTED: 'Ready',
    FAILED: 'Failed'
  };

  return statusMap[status] || status;
}

/**
 * Get a status color class based on status
 * @param status - The status
 * @returns Tailwind CSS color classes
 */
export function getStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-700',
    PROCESSING: 'bg-blue-100 text-blue-700',
    CONVERTED: 'bg-green-100 text-green-700',
    FAILED: 'bg-red-100 text-red-700',
    ACTIVE: 'bg-green-100 text-green-700',
    INACTIVE: 'bg-gray-100 text-gray-700'
  };

  return colorMap[status] || 'bg-gray-100 text-gray-700';
}

/**
 * Format bytes to a compact representation for display
 * @param bytes - The number of bytes
 * @returns Compact formatted string
 */
export function formatBytesCompact(bytes: number): string {
  if (bytes === 0) return '0B';

  const units = ['B', 'KB', 'MB', 'GB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + units[i];
}

/**
 * Format a count with a label (singular or plural)
 * @param count - The count
 * @param singular - Singular form of the label
 * @param plural - Plural form of the label (default: singular + 's')
 * @returns Formatted string with count and label
 */
export function formatCountWithLabel(
  count: number,
  singular: string,
  plural?: string
): string {
  const label = count === 1 ? singular : (plural || `${singular}s`);
  return `${formatNumber(count)} ${label}`;
}

// Export default object with all utilities
export default {
  formatFileSize,
  formatDate,
  formatRelativeTime,
  formatNumber,
  formatPercentage,
  formatDuration,
  truncateString,
  capitalize,
  toTitleCase,
  formatMimeType,
  formatUploadStatus,
  getStatusColor,
  formatBytesCompact,
  formatCountWithLabel
};
