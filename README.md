# KStore

Simple product catalog with images connected to Google Drive. No payments — browse, like, and contact via WhatsApp.

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript)
- **Styling**: Tailwind CSS
- **Font**: Cormorant Garamond (Google Fonts)
- **Backend**: Google Sheets API + Google Drive API (service account)
- **Photo management**: Google Apps Script (folder creation, upload, delete)
- **Auth**: Single admin session stored in Sheets
- **Deployment**: Vercel

## How It Works

Products are stored as rows in a Google Sheet. Product photos live in Google Drive folders, one folder per product. A Google Apps Script handles Drive operations (create folder, upload image, delete image) triggered via HTTP POST.

The frontend is a mobile-first catalog where users can browse products, like them (heart button), and contact the seller via WhatsApp. Admin can log in (triple-tap on catalog title) to create/edit products, manage photos, and toggle visibility.

## Setup

### 1. Google Cloud Service Account

Create a service account with access to Google Sheets API and Google Drive API. Download the JSON key file.

### 2. Google Spreadsheet

Create a spreadsheet with these sheets:

| Sheet | Columns |
|-------|---------|
| **Productos** | ID, Nombre, Descripcion, Precio, Estado, FechaRegistro, FechaActualizacion, Publico, CarpetaID, FotoPortada, Tags |
| **Likes** | ID, Total |
| **Sessions** | Token, CreatedAt |
| **Config** | Key, Value |

**Config keys:**
- `page_title` — catalog header title
- `page_subtitle` — catalog subtitle
- `admin_user` — admin username
- `admin_password` — admin password
- `whatsapp_number` — seller WhatsApp number (with country code, no + or spaces)

**Likes sheet**: rows are created automatically when users like products.

### 3. Google Drive

Create a root folder in Drive. Copy its folder ID from the URL.

### 4. Google Apps Script

Open the spreadsheet, go to Extensions > Apps Script. Paste the code from `.gas/Code.gs` and `.gas/Vars.gs`. Update `ROOT_FOLDER_ID` in Vars.gs with your root folder ID. Deploy as Web App (execute as Me, accessible by Anyone). Copy the deployment URL — extract the script ID from it.

### 5. Environment Variables

Create `.env.local`:

```
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
GOOGLE_SPREADSHEET_ID=your-spreadsheet-id
GOOGLE_DRIVE_ROOT_FOLDER_ID=your-root-folder-id
GOOGLE_GAS_ID=your-gas-deployment-id
```

### 6. Install & Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000/catalog`.

## Features

- **Public catalog**: browse products with photos, prices, descriptions
- **Like system**: heart button with localStorage persistence + server count
- **Tag filtering**: select or type tags to filter the catalog
- **WhatsApp contact**: "Estoy interesado" button opens WhatsApp with product info
- **Admin mode**: triple-tap on catalog title to log in
  - Create/delete products (with Google Drive folder)
  - Upload/delete photos
  - Edit fields (price, description, tags, status)
  - Toggle visibility (Publico)
  - Set cover photo
- **Non-public products**: shown to admin with opacity + red border + "Oculto" label

## Project Structure

```
src/
├── app/
│   ├── api/           # API routes
│   ├── catalog/       # Catalog page
│   ├── product/       # Product detail page
│   └── layout.tsx     # Root layout
├── components/        # React components
└── lib/
    ├── google.ts      # Sheets/Drive/GAS client
    ├── types.ts       # TypeScript types
    ├── cache.ts       # Server-side cache
    └── client-store.ts # Client-side cache
.gas/                  # Google Apps Script code
```
