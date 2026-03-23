# Study Page Generator

A web application that transforms study materials (documents, spreadsheets, presentations, PDFs) into interactive study pages with flashcards and chapters.

## Project Information

| Field | Value |
|-------|-------|
| **Railway Project** | [Study Page Generator](https://railway.com/project/5b8e776a-f980-497c-b29d-04a6d524d624) |
| **Project ID** | `5b8e776a-f980-497c-b29d-04a6d524d624` |
| **Status** | Active Development |

## Features

- 📄 **Multi-format Support**: Upload PDF, DOCX, XLSX, PPTX, TXT, and MD files
- 🔄 **Automatic Conversion**: Documents are automatically converted to structured markdown
- 📚 **Chapter Extraction**: Content is organized into navigable chapters
- 🎴 **Flashcard Generation**: Automatically generates flashcards from content
- 🔗 **Unique URLs**: Each study page gets a shareable URL
- 📊 **View Tracking**: Track engagement with your study pages
- 🚀 **Fast & Modern**: Built with SvelteKit and Tailwind CSS

## Tech Stack

- **Frontend**: SvelteKit + Svelte 4
- **Styling**: Tailwind CSS
- **Backend**: Node.js adapter
- **Database**: PostgreSQL with Prisma ORM
- **Document Processing**: 
  - PDF: pdf-parse
  - DOCX: mammoth
  - XLSX: xlsx
  - PPTX: jszip (custom parser)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or pnpm
- PostgreSQL database

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd study-page-generator
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/study_page_generator"
BASE_URL="http://localhost:3000"
NODE_ENV="development"
```

4. Initialize the database:
```bash
npm run db:generate
npm run db:push
```

5. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

## Project Structure

```
study-page-generator/
├── src/
│   ├── lib/
│   │   ├── components/          # Svelte components
│   │   │   ├── UploadZone.svelte
│   │   │   ├── FileList.svelte
│   │   │   ├── GenerationButton.svelte
│   │   │   └── ui/              # Reusable UI components
│   │   ├── server/              # Server-side logic
│   │   │   ├── database.ts      # DB connection & queries
│   │   │   ├── storage.ts       # File storage handling
│   │   │   └── conversion/      # Document converters
│   │   ├── generators/          # Page generation
│   │   ├── utils/               # Helper utilities
│   │   └── types/               # TypeScript types
│   ├── routes/                  # SvelteKit routes
│   │   ├── api/                 # API endpoints
│   │   ├── dashboard/           # Dashboard page
│   │   └── study/[slug]/       # Study page view
│   ├── app.html                 # Base HTML template
│   ├── app.css                  # Global styles
│   └── hooks.server.ts          # Server hooks
├── static/                      # Static assets
├── prisma/
│   └── schema.prisma           # Database schema
├── tests/                       # Test files
├── package.json
├── svelte.config.js
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## API Endpoints

### Upload Files

```
POST /api/upload
```

Upload one or more files for processing.

**Request**: Multipart form data with `files` field

**Response**:
```json
{
  "success": true,
  "uploads": [
    {
      "id": "uuid",
      "filename": "stored-filename.pdf",
      "originalName": "original.pdf",
      "mimeType": "application/pdf",
      "size": 102400,
      "status": "PENDING",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### Generate Study Page

```
POST /api/generate
```

Generate a study page from uploaded files.

**Request**:
```json
{
  "uploadIds": ["uuid1", "uuid2"],
  "title": "My Study Page",
  "description": "Optional description"
}
```

**Response**:
```json
{
  "success": true,
  "slug": "my-study-page-abc123",
  "url": "http://localhost:3000/study/my-study-page-abc123",
  "pageId": "uuid"
}
```

### List Pages

```
GET /api/pages
```

List all generated study pages.

**Query Parameters**:
- `userId` - Filter by user ID
- `limit` - Maximum results (default: 20, max: 100)
- `offset` - Pagination offset
- `includeInactive` - Include inactive pages

## Database Schema

### Upload

| Field | Type | Description |
|-------|------|-------------|
| id | String (UUID) | Primary key |
| filename | String | Stored filename |
| originalName | String | Original filename |
| mimeType | String | MIME type |
| size | Int | File size in bytes |
| status | Enum | PENDING, PROCESSING, CONVERTED, FAILED |
| markdownContent | String? | Converted content |
| createdAt | DateTime | Creation timestamp |

### GeneratedPage

| Field | Type | Description |
|-------|------|-------------|
| id | String (UUID) | Primary key |
| slug | String | URL slug (unique) |
| title | String | Page title |
| description | String? | Page description |
| content | Json | Page content (chapters, flashcards, etc.) |
| viewCount | Int | View counter |
| isActive | Boolean | Active status |
| createdAt | DateTime | Creation timestamp |

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run check` | Type-check with svelte-check |
| `npm run lint` | Lint with ESLint |
| `npm run format` | Format with Prettier |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push schema to database |
| `npm run db:migrate` | Create and run migration |
| `npm run db:studio` | Open Prisma Studio |
| `npm run test` | Run tests with Vitest |

## Deployment

### Railway

The project is configured for Railway deployment:

1. Connect your repository to Railway
2. Set environment variables in Railway dashboard
3. Deploy!

The `railway.json` file configures:
- Node.js buildpack
- Prisma database migrations
- Health check endpoint
- Auto-restart on failure

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `BASE_URL` | Application base URL | Yes |
| `NODE_ENV` | Environment (development/production) | Yes |
| `SESSION_SECRET` | Secret for session cookies | Recommended |
| `UPLOAD_DIR` | Upload directory path | No (default: ./uploads) |
| `MAX_FILE_SIZE` | Max file size in bytes | No (default: 50MB) |

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details.

## Acknowledgments

- Built with [SvelteKit](https://kit.svelte.dev/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Database by [Prisma](https://www.prisma.io/)
- Document parsing powered by mammoth, pdf-parse, and xlsx