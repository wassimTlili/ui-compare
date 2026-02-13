# UI Compare — AI-Powered Visual QA

A production-grade Next.js application that performs automated visual comparison between Figma designs and actual UI implementations using Azure OpenAI Vision.

## 🚀 Features

- **Secure Authentication**: Login page with environment-based credentials
- **AI-Powered Analysis**: Uses Azure OpenAI GPT-4 Vision for detailed visual comparison
- **Email Alerts**: Automatic email notifications for critical UI issues
- **Drag & Drop Upload**: Intuitive image upload for Figma designs and screenshots
- **Comprehensive Scoring**: 6 category breakdown with weighted overall compatibility score
- **PDF Reports**: Downloadable professional QA reports
- **Structured Output**: JSON-formatted analysis with detailed issues per category
- **Production Ready**: Built with Next.js 16, TypeScript, and Tailwind CSS

## 🔒 Authentication

The application is now secured with a login system:

- Access requires authentication via credentials stored in environment variables
- Session-based authentication with HTTP-only cookies
- Protected routes with Next.js middleware
- Logout functionality available in the app header
- Default username: `cardinels` (configurable in `.env.local`)

To set up authentication:
1. Update `AUTH_USERNAME` and `AUTH_PASSWORD` in your `.env.local` file
2. Optionally change `SESSION_SECRET` to a secure random string
3. Restart your development server

## 📧 Email Notifications

Automatically send email reports when critical UI issues are detected:

- **SMTP Support**: Works with Gmail, SendGrid, or any SMTP service
- **Beautiful HTML Templates**: Professional email design with category breakdown
- **One-Click Send**: Email button appears only when critical issues exist
- **Configurable Recipients**: Set recipient email in environment variables

### Gmail Setup (Recommended)
1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password: [Google Account Settings](https://myaccount.google.com/apppasswords)
3. Use your Gmail address and App Password in `.env.local`:
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-16-char-app-password
   EMAIL_FROM=your-email@gmail.com
   EMAIL_TO=recipient@example.com
   ```

### Other SMTP Services
- **SendGrid**: Use API key as password, `smtp.sendgrid.net` as host
- **Mailgun**: Use your Mailgun SMTP credentials
- **Custom SMTP**: Any SMTP server with authentication

## 📊 Analysis Categories

| Category | Weight | Analysis Focus |
|----------|--------|----------------|
| **Layout Structure** | 25% | Alignment, spacing, grid consistency, positioning |
| **Color** | 20% | Background, text, borders, opacity, gradients |
| **Typography** | 15% | Font family, weight, size, line height, spacing |
| **Components** | 15% | Buttons, inputs, cards, icons, shadows |
| **Spacing** | 15% | Margins, padding, dimensions |
| **Visual Hierarchy** | 10% | Heading prominence, CTA visibility |

## 🛠️ Tech Stack

- **Framework**: Next.js 16.1.6 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **AI SDK**: Vercel AI SDK v6 + @ai-sdk/azure
- **PDF Generation**: jsPDF + jspdf-autotable
- **Icons**: Lucide React

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/wassimTlili/ui-compare.git
   
   # Email Configuration (optional, for critical issue alerts)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   EMAIL_FROM=your-email@gmail.com
   EMAIL_TO=recipient@example.com
   cd ui-compare
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

   Fill in your Azure OpenAI credentials and authentication details:
   ```env
   # Azure OpenAI Configuration
   AZURE_OPENAI_API_KEY=your-api-key
   AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com
   AZURE_OPENAI_DEPLOYMENT=gpt-4o
   AZURE_OPENAI_API_VERSION=2024-10-21
   
   # Authentication (required for login)
   AUTH_USERNAME=cardinels
   AUTH_PASSWORD=your-secure-password-here
   SESSION_SECRET=your-secret-key-for-jwt-signing
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000)

## 🔑 Getting Azure OpenAI Credentials

1. Go to [Azure uth/login`
Authenticates user with credentials from environment variables.

**Request**: `application/json`
- `username`: string
- `password`: string

**Response**: JSON with success status and sets HTTP-only cookie

### PLogin**: Sign in with your credentials (set in environment variables)
2. **Upload Images**: Upload your Figma design (reference) and actual screenshot
3. **AI Analysis**: Azure OpenAI Vision model performs detailed comparison
4. **View Results**: See category scores, detailed issues, and overall compatibility
5. **Download Report**: Generate a professional PDF report for stakeholders
6. **Logout**: Securely end your session when finished

### POST `/api/analyze`
Analyzes two images (Figma design + actual screenshot). Requires authentication
3. Under **Keys and Endpoint**, copy:
   - API Key
   - Endpoint URL
4. Under **Deployments**, note your GPT-4 Vision model deployment name

## 📖 How It Works

1. **Login**: Sign in with your credentials (set in environment variables)
2. **Upload Images**: Upload your Figma design (reference) and actual screenshot
3. **AI Analysis**: Azure OpenAI Vision model performs detailed comparison
4. **View Results**: See category scores, detailed issues, and overall compatibility
5. **Email Critical Issues**: Send alert emails when production blockers are detected
6. **Download Report**: Generate a professional PDF report for stakeholders
7. **Logout**: Securely end your session when finished

## 🎯 API Routes

### POST `/api/auth/login`
Authenticates user with credentials from environment variables.

**Request**: `application/json`
- `username`: string
- `password`: string

**Response**: JSON with success status and sets HTTP-only cookie

### POST `/api/auth/logout`
Destroys the current session.

**Response**: JSON with success status

### POST `/api/send-email`
Sends critical issues report via email when issues are detected.

**Request**: `application/json` with analysis object

**Response**: JSON with success status

### POST `/api/analyze`
Analyzes two images (Figma design + actual screenshot). Requires authentication.

**Request**: `multipart/form-data`
- `figmaImage`: File
- `actualImage`: File

**Response**: JSON with detailed analysis including scores and issues per category

### POST `/api/report`
Generates a PDF report from analysis results. Requires authentication.

**Request**: `application/json` with analysis object

**Response**: PDF file (application/pdf)

## 🎨 Scoring System

- **100**: Pixel perfect
- **90-99**: Extremely minor differences
- **70-89**: Noticeable inconsistencies
- **50-69**: Moderate mismatch
- **<50**: Major layout/design deviation

## 🚢 Deploy on Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/wassimTlili/ui-compare)

Don't forget to add your environment variables in the Vercel dashboard:
- `AZURE_OPENAI_API_KEY`
- `AZURE_OPENAI_ENDPOINT`
- `AZURE_OPENAI_DEPLOYMENT`
- `AZURE_OPENAI_API_VERSION`
- `AUTH_USERNAME`
- `AUTH_PASSWORD`
- `SESSION_SECRET`
- `EMAIL_HOST` (optional)
- `EMAIL_PORT` (optional)
- `EMAIL_USER` (optional)
- `EMAIL_PASS` (optional)
- `EMAIL_FROM` (optional)
- `EMAIL_TO` (optional)

## 📄 License

MIT License

## 📧 Contact

**Wassim Tlili** - [@wassimTlili](https://github.com/wassimTlili)
