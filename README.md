# UI Compare — AI-Powered Visual QA

A production-grade Next.js application that performs automated visual comparison between Figma designs and actual UI implementations using Azure OpenAI Vision.

## 🚀 Features

- **AI-Powered Analysis**: Uses Azure OpenAI GPT-4 Vision for detailed visual comparison
- **Drag & Drop Upload**: Intuitive image upload for Figma designs and screenshots
- **Comprehensive Scoring**: 6 category breakdown with weighted overall compatibility score
- **PDF Reports**: Downloadable professional QA reports
- **Structured Output**: JSON-formatted analysis with detailed issues per category
- **Production Ready**: Built with Next.js 16, TypeScript, and Tailwind CSS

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

   Fill in your Azure OpenAI credentials:
   ```env
   AZURE_OPENAI_API_KEY=your-api-key
   AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com
   AZURE_OPENAI_DEPLOYMENT=gpt-4o
   AZURE_OPENAI_API_VERSION=2024-10-21
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000)

## 🔑 Getting Azure OpenAI Credentials

1. Go to [Azure Portal](https://portal.azure.com)
2. Create or navigate to your Azure OpenAI resource
3. Under **Keys and Endpoint**, copy:
   - API Key
   - Endpoint URL
4. Under **Deployments**, note your GPT-4 Vision model deployment name

## 📖 How It Works

1. **Upload Images**: Upload your Figma design (reference) and actual screenshot
2. **AI Analysis**: Azure OpenAI Vision model performs detailed comparison
3. **View Results**: See category scores, detailed issues, and overall compatibility
4. **Download Report**: Generate a professional PDF report for stakeholders

## 🎯 API Routes

### POST `/api/analyze`
Analyzes two images (Figma design + actual screenshot).

**Request**: `multipart/form-data`
- `figmaImage`: File
- `actualImage`: File

**Response**: JSON with detailed analysis including scores and issues per category

### POST `/api/report`
Generates a PDF report from analysis results.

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

Don't forget to add your Azure OpenAI environment variables in the Vercel dashboard.

## 📄 License

MIT License

## 📧 Contact

**Wassim Tlili** - [@wassimTlili](https://github.com/wassimTlili)
