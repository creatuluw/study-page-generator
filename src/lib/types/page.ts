// src/lib/types/page.ts

/**
 * Chapter structure for study pages
 */
export interface Chapter {
  /** Unique identifier for the chapter */
  id: string;
  /** Chapter title */
  title: string;
  /** Optional subtitle or description */
  subtitle?: string;
  /** HTML content of the chapter */
  content: string;
  /** Order in the sequence */
  order?: number;
  /** Estimated reading time in minutes */
  readingTime?: number;
}

/**
 * Flashcard for study pages
 */
export interface Flashcard {
  /** Unique identifier for the flashcard */
  id?: string;
  /** Chapter this flashcard belongs to */
  chapter?: string;
  /** The question/prompt */
  question: string;
  /** The answer/response */
  answer: string;
  /** Difficulty level (1-5) */
  difficulty?: number;
  /** Tags for categorization */
  tags?: string[];
}

/**
 * Learning objective for study pages
 */
export interface LearningObjective {
  /** Unique identifier */
  id: string;
  /** The objective text */
  text: string;
  /** Whether this objective has been completed */
  completed?: boolean;
}

/**
 * Hero section configuration
 */
export interface HeroConfig {
  /** Tag/badge text above the title */
  tag?: string;
  /** Main hero title */
  title: string;
  /** Subtitle heading text */
  subtitleHeading?: string;
  /** Description paragraph */
  description?: string;
  /** Tags to display */
  tags?: string[];
  /** Action cards configuration */
  actionCards?: ActionCard[];
  /** CTA banner configuration */
  ctaBanner?: CTABanner;
  /** Primary button configuration */
  primaryButton?: ButtonConfig;
  /** Secondary button configuration */
  secondaryButton?: ButtonConfig;
}

/**
 * Action card for hero section
 */
export interface ActionCard {
  /** Card title */
  title: string;
  /** Card description */
  description?: string;
  /** Icon name or URL */
  icon?: string;
  /** Link URL */
  href?: string;
  /** Click handler name */
  onclick?: string;
}

/**
 * CTA Banner configuration
 */
export interface CTABanner {
  /** Banner text */
  text: string;
  /** Button configuration */
  button?: ButtonConfig;
}

/**
 * Button configuration
 */
export interface ButtonConfig {
  /** Button text */
  text: string;
  /** Link URL */
  href?: string;
  /** Click handler name */
  onclick?: string;
  /** Button style variant */
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost';
}

/**
 * Section header configuration
 */
export interface SectionHeaderConfig {
  /** Section title */
  title: string;
  /** Optional subtitle */
  subtitle?: string;
  /** Optional badge text */
  badge?: string;
}

/**
 * Footer configuration
 */
export interface FooterConfig {
  /** Footer title/logo text */
  title?: string;
  /** Footer description text */
  text?: string;
  /** Footer links */
  links?: FooterLink[];
  /** Copyright text */
  copyright?: string;
}

/**
 * Footer link configuration
 */
export interface FooterLink {
  /** Link text */
  text: string;
  /** Link URL */
  href: string;
  /** External link flag */
  external?: boolean;
}

/**
 * Navigation configuration
 */
export interface NavConfig {
  /** Logo configuration */
  logo?: LogoConfig;
  /** Navigation links */
  links?: NavLink[];
  /** Show theme toggle */
  showThemeToggle?: boolean;
}

/**
 * Logo configuration
 */
export interface LogoConfig {
  /** Logo image URL */
  src?: string;
  /** Logo alt text */
  alt?: string;
  /** Logo text (if no image) */
  text?: string;
  /** Link URL */
  href?: string;
}

/**
 * Navigation link configuration
 */
export interface NavLink {
  /** Link text */
  text: string;
  /** Link URL */
  href: string;
  /** External link flag */
  external?: boolean;
}

/**
 * Site configuration for generated pages
 */
export interface SiteConfig {
  /** Hero section configuration */
  hero?: HeroConfig;
  /** Section header configuration */
  sectionHeader?: SectionHeaderConfig;
  /** Footer configuration */
  footer?: FooterConfig;
  /** Navigation configuration */
  nav?: NavConfig;
  /** Page title */
  pageTitle?: string;
  /** Meta description */
  metaDescription?: string;
  /** Theme configuration */
  theme?: ThemeConfig;
}

/**
 * Theme configuration
 */
export interface ThemeConfig {
  /** Primary color */
  primaryColor?: string;
  /** Accent color */
  accentColor?: string;
  /** Background color */
  backgroundColor?: string;
  /** Font family */
  fontFamily?: string;
  /** Dark mode flag */
  darkMode?: boolean;
}

/**
 * Page content structure
 */
export interface PageContent {
  /** Array of chapters */
  chapters: Chapter[];
  /** Array of flashcards */
  flashcards: Flashcard[];
  /** Learning objectives */
  learningObjectives?: LearningObjective[];
  /** Site configuration */
  siteConfig: SiteConfig;
  /** Raw markdown content (optional) */
  rawMarkdown?: string;
}

/**
 * Generated page database model
 */
export interface GeneratedPage {
  /** Unique identifier */
  id: string;
  /** User ID (optional) */
  userId?: string;
  /** URL slug */
  slug: string;
  /** Page title */
  title: string;
  /** Page description */
  description?: string;
  /** Page content as JSON */
  content: PageContent;
  /** Template version */
  templateVersion: string;
  /** IDs of uploaded files used to generate this page */
  uploadIds: string[];
  /** View count */
  viewCount: number;
  /** Active status */
  isActive: boolean;
  /** Creation timestamp */
  createdAt: Date;
  /** Last update timestamp */
  updatedAt: Date;
}

/**
 * Page creation request
 */
export interface CreatePageRequest {
  /** Page title */
  title: string;
  /** Page description */
  description?: string;
  /** Upload IDs to use */
  uploadIds: string[];
  /** User ID (optional) */
  userId?: string;
  /** Template version (optional) */
  templateVersion?: string;
}

/**
 * Page update request
 */
export interface UpdatePageRequest {
  /** Page title */
  title?: string;
  /** Page description */
  description?: string;
  /** Page content */
  content?: Partial<PageContent>;
  /** Active status */
  isActive?: boolean;
}

/**
 * Page list item for listings
 */
export interface PageListItem {
  /** Page ID */
  id: string;
  /** URL slug */
  slug: string;
  /** Page title */
  title: string;
  /** Page description */
  description?: string;
  /** View count */
  viewCount: number;
  /** Creation timestamp */
  createdAt: Date;
  /** Is active flag */
  isActive: boolean;
}

/**
 * Page query options
 */
export interface PageQueryOptions {
  /** Filter by user ID */
  userId?: string;
  /** Filter by active status */
  isActive?: boolean;
  /** Include content in response */
  includeContent?: boolean;
  /** Pagination offset */
  offset?: number;
  /** Pagination limit */
  limit?: number;
  /** Sort by field */
  sortBy?: 'createdAt' | 'title' | 'viewCount';
  /** Sort direction */
  sortDirection?: 'asc' | 'desc';
}
