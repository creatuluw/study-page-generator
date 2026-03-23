// src/lib/types/api.ts

/**
 * API Request and Response Type Definitions
 */

// ============================================================================
// Upload Types
// ============================================================================

/**
 * Request payload for file upload
 */
export interface UploadRequest {
  /** Files to upload */
  files: FileList | File[];
  /** Optional user ID */
  userId?: string;
  /** Optional metadata */
  metadata?: Record<string, string>;
}

/**
 * Response for successful file upload
 */
export interface UploadResponse {
  /** Whether upload was successful */
  success: boolean;
  /** Array of uploaded file information */
  uploads: UploadedFile[];
  /** Error message if failed */
  error?: string;
}

/**
 * Information about an uploaded file
 */
export interface UploadedFile {
  /** Unique identifier for the upload */
  id: string;
  /** Server-side filename */
  filename: string;
  /** Original filename */
  originalName: string;
  /** MIME type */
  mimeType: string;
  /** File size in bytes */
  size: number;
  /** Upload status */
  status: UploadStatus;
  /** Upload timestamp */
  createdAt: string;
}

/**
 * Upload status enum
 */
export type UploadStatus = 'PENDING' | 'PROCESSING' | 'CONVERTED' | 'FAILED';

// ============================================================================
// Generate Types
// ============================================================================

/**
 * Request payload for page generation
 */
export interface GenerateRequest {
  /** IDs of uploaded files to include */
  uploadIds: string[];
  /** Title for the generated page */
  title: string;
  /** Optional description */
  description?: string;
  /** Optional user ID */
  userId?: string;
  /** Template version to use */
  templateVersion?: string;
  /** Additional options */
  options?: GenerateOptions;
}

/**
 * Generation options
 */
export interface GenerateOptions {
  /** Include flashcards */
  includeFlashcards?: boolean;
  /** Include table of contents */
  includeToc?: boolean;
  /** Custom theme */
  theme?: 'light' | 'dark' | 'auto';
  /** Enable sharing */
  enableSharing?: boolean;
}

/**
 * Response for page generation
 */
export interface GenerateResponse {
  /** Whether generation was successful */
  success: boolean;
  /** Generated page slug */
  slug: string;
  /** Full URL to the page */
  url: string;
  /** Page ID */
  pageId: string;
  /** Error message if failed */
  error?: string;
}

// ============================================================================
// Page Types
// ============================================================================

/**
 * Request for listing pages
 */
export interface PagesListRequest {
  /** Filter by user ID */
  userId?: string;
  /** Include inactive pages */
  includeInactive?: boolean;
  /** Maximum number of results */
  limit?: number;
  /** Pagination offset */
  offset?: number;
  /** Sort field */
  sortBy?: 'createdAt' | 'title' | 'viewCount';
  /** Sort order */
  sortOrder?: 'asc' | 'desc';
}

/**
 * Response for listing pages
 */
export interface PagesListResponse {
  /** Whether request was successful */
  success: boolean;
  /** Array of pages */
  pages: PageSummary[];
  /** Total count of pages */
  total: number;
  /** Error message if failed */
  error?: string;
}

/**
 * Summary of a generated page
 */
export interface PageSummary {
  /** Page ID */
  id: string;
  /** URL slug */
  slug: string;
  /** Page title */
  title: string;
  /** Page description */
  description?: string;
  /** Creation date */
  createdAt: string;
  /** Last update date */
  updatedAt: string;
  /** View count */
  viewCount: number;
  /** Whether page is active */
  isActive: boolean;
}

/**
 * Request for a single page
 */
export interface PageRequest {
  /** Page slug */
  slug: string;
  /** Include full content */
  includeContent?: boolean;
}

/**
 * Response for a single page
 */
export interface PageResponse {
  /** Whether request was successful */
  success: boolean;
  /** Page data */
  page: GeneratedPage | null;
  /** Error message if failed */
  error?: string;
}

/**
 * Full generated page data
 */
export interface GeneratedPage {
  /** Page ID */
  id: string;
  /** URL slug */
  slug: string;
  /** Page title */
  title: string;
  /** Page description */
  description?: string;
  /** Parsed page content */
  content: PageContent;
  /** Template version used */
  templateVersion: string;
  /** Upload IDs used */
  uploadIds: string[];
  /** View count */
  viewCount: number;
  /** Whether page is active */
  isActive: boolean;
  /** Creation date */
  createdAt: string;
  /** Last update date */
  updatedAt: string;
}

/**
 * Parsed page content structure
 */
export interface PageContent {
  /** Hero section configuration */
  hero: HeroConfig;
  /** Navigation configuration */
  nav: NavConfig;
  /** Footer configuration */
  footer: FooterConfig;
  /** Chapter content */
  chapters: Chapter[];
  /** Flashcards */
  flashcards: Flashcard[];
  /** Learning objectives */
  learningObjectives?: string[];
  /** Table of contents */
  toc?: TableOfContents;
  /** Additional metadata */
  metadata?: Record<string, unknown>;
}

// ============================================================================
// Content Types
// ============================================================================

/**
 * Hero section configuration
 */
export interface HeroConfig {
  /** Tag/label above title */
  tag?: string;
  /** Main title */
  title: string;
  /** Subtitle heading */
  subtitleHeading?: string;
  /** Description text */
  description?: string;
  /** Tags array */
  tags?: string[];
  /** Action cards */
  actionCards?: ActionCard[];
  /** CTA banner */
  ctaBanner?: CtaBanner;
}

/**
 * Navigation configuration
 */
export interface NavConfig {
  /** Logo URL or text */
  logo?: string;
  /** Navigation links */
  links?: NavLink[];
}

/**
 * Navigation link
 */
export interface NavLink {
  /** Link text */
  text: string;
  /** Link URL */
  href: string;
  /** Whether link is external */
  external?: boolean;
}

/**
 * Footer configuration
 */
export interface FooterConfig {
  /** Footer title */
  title?: string;
  /** Footer text */
  text?: string;
  /** Footer links */
  links?: NavLink[];
  /** Copyright text */
  copyright?: string;
}

/**
 * Action card for hero section
 */
export interface ActionCard {
  /** Card title */
  title: string;
  /** Card description */
  description?: string;
  /** Card icon */
  icon?: string;
  /** Card link */
  href?: string;
  /** Button text */
  buttonText?: string;
}

/**
 * CTA Banner configuration
 */
export interface CtaBanner {
  /** Banner text */
  text: string;
  /** Primary button */
  primaryButton?: ButtonConfig;
  /** Secondary button */
  secondaryButton?: ButtonConfig;
}

/**
 * Button configuration
 */
export interface ButtonConfig {
  /** Button text */
  text: string;
  /** Button link */
  href?: string;
  /** Onclick handler (for client-side) */
  onclick?: string;
}

/**
 * Chapter content
 */
export interface Chapter {
  /** Chapter ID */
  id: string;
  /** Chapter title */
  title: string;
  /** Chapter subtitle */
  subtitle?: string;
  /** Chapter content (markdown or HTML) */
  content: string;
  /** Chapter order */
  order?: number;
}

/**
 * Flashcard content
 */
export interface Flashcard {
  /** Associated chapter ID */
  chapter?: string;
  /** Question text */
  question: string;
  /** Answer text */
  answer: string;
  /** Flashcard order */
  order?: number;
}

/**
 * Table of contents entry
 */
export interface TableOfContents {
  /** TOC entries */
  entries: TocEntry[];
}

/**
 * TOC entry
 */
export interface TocEntry {
  /** Entry title */
  title: string;
  /** Entry ID/anchor */
  id: string;
  /** Nesting level */
  level: number;
  /** Child entries */
  children?: TocEntry[];
}

// ============================================================================
// Error Types
// ============================================================================

/**
 * API error response
 */
export interface ApiError {
  /** Whether request was successful */
  success: false;
  /** Error type */
  error: string;
  /** Error message */
  message: string;
  /** Error code */
  code?: string;
  /** Additional details */
  details?: Record<string, unknown>;
}

/**
 * Common error codes
 */
export enum ErrorCode {
  // Upload errors
  INVALID_FILE_TYPE = 'INVALID_FILE_TYPE',
  FILE_TOO_LARGE = 'FILE_TOO_LARGE',
  UPLOAD_FAILED = 'UPLOAD_FAILED',
  CONVERSION_FAILED = 'CONVERSION_FAILED',

  // Generation errors
  NO_UPLOADS = 'NO_UPLOADS',
  GENERATION_FAILED = 'GENERATION_FAILED',
  TEMPLATE_NOT_FOUND = 'TEMPLATE_NOT_FOUND',

  // Page errors
  PAGE_NOT_FOUND = 'PAGE_NOT_FOUND',
  PAGE_INACTIVE = 'PAGE_INACTIVE',

  // General errors
  INVALID_REQUEST = 'INVALID_REQUEST',
  UNAUTHORIZED = 'UNAUTHORIZED',
  RATE_LIMITED = 'RATE_LIMITED',
  INTERNAL_ERROR = 'INTERNAL_ERROR'
}

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Pagination parameters
 */
export interface Pagination {
  /** Page number (1-indexed) */
  page: number;
  /** Items per page */
  limit: number;
  /** Total items */
  total?: number;
}

/**
 * Sort parameters
 */
export interface Sort {
  /** Field to sort by */
  field: string;
  /** Sort direction */
  direction: 'asc' | 'desc';
}

/**
 * API response wrapper
 */
export interface ApiResponse<T> {
  /** Whether request was successful */
  success: boolean;
  /** Response data */
  data?: T;
  /** Error message */
  error?: string;
  /** Error code */
  code?: string;
}

/**
 * Health check response
 */
export interface HealthCheckResponse {
  /** Service status */
  status: 'ok' | 'error';
  /** Database status */
  database: 'connected' | 'disconnected';
  /** Service version */
  version: string;
  /** Timestamp */
  timestamp: string;
}
