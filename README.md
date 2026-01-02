# Bookstore Backend API

A TypeScript-based backend system for managing bookstore inventory with CSV import and PDF report generation capabilities.

## Features

- CSV-based inventory upload with automatic entity matching and creation
- PDF report generation with top books and authors
- PostgreSQL database with Sequelize ORM
- Dockerized deployment
- RESTful API with Express

## Tech Stack

- **Backend**: Node.js & Express
- **Language**: TypeScript
- **ORM**: Sequelize
- **Database**: PostgreSQL
- **File Processing**: csv-parse, multer
- **PDF Generation**: pdfkit
- **Containerization**: Docker & Docker Compose

## Database Schema

- **stores**: id, name, address, logo, createdAt, updatedAt
- **authors**: id, name, createdAt, updatedAt
- **books**: id, name, pages, author_id, createdAt, updatedAt
- **store_books**: store_id, book_id, price, copies, sold_out, createdAt, updatedAt

## Getting Started

### Prerequisites

- Docker and Docker Compose installed
- (Optional) Node.js 18+ if running locally

### Running with Docker

1. Clone the repository
2. Start the application:

```bash
docker-compose up --build
```

The API will be available at `http://localhost:3000`

### Running Locally

1. Install dependencies:

```bash
npm install
```

2. Set up PostgreSQL database and create `.env` file:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=bookstore
NODE_ENV=development
```

3. Start PostgreSQL (if not using Docker):

```bash
# Using Docker for PostgreSQL only
docker run --name bookstore-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=bookstore \
  -p 5432:5432 \
  -d postgres:15-alpine
```

4. Run in development mode:

```bash
npm run dev
```

5. Build for production:

```bash
npm run build
npm start
```

## API Endpoints

### 1. Health Check

**Endpoint:** `GET /health`

**Description:** Check if the API is running

**Example:**
```bash
curl http://localhost:3000/health
```

**Response:**
```json
{"status":"ok"}
```

### 2. Upload Inventory CSV

**Endpoint:** `POST /api/inventory/upload`

**Description:** Upload a CSV file to import/update inventory data

**CSV Format:**
```csv
store_name,store_address,book_name,pages,author_name,price,logo
BookWorld,123 Main St,The Great Gatsby,180,F. Scott Fitzgerald,15.99,
BookWorld,123 Main St,1984,328,George Orwell,19.99,
```

**Example:**
```bash
curl -X POST http://localhost:3000/api/inventory/upload \
  -F "file=@test-inventory.csv"
```

**Response:**
```json
{
  "message": "CSV processed successfully",
  "successfulRows": 11,
  "errors": []
}
```

**Features:**
- Automatically creates stores, authors, and books if they don't exist
- Updates existing records by matching store name, author name, and book name
- Increments book copies if the store already stocks the book
- Updates price to the latest value from CSV
- Validates required fields and data types
- Returns detailed error messages for failed rows

### 3. Download Store Report

**Endpoint:** `GET /api/store/:id/download-report`

**Description:** Generate and download a PDF report for a specific store

**Example:**
```bash
# Download report for store with ID 1
curl -X GET http://localhost:3000/api/store/1/download-report \
  --output report.pdf
```

**Report Contents:**
- Store name and address
- Store logo (if available)
- **Top 5 Priciest Books**: The 5 books with the highest prices
- **Top 5 Prolific Authors**: The 5 authors with the greatest number of available books

**Filename Format:** `[Store_Name]-Report-YYYY-MM-DD.pdf`

## Testing the API

### Step 1: Upload Sample Data

A sample CSV file (`test-inventory.csv`) is included. Upload it:

```bash
curl -X POST http://localhost:3000/api/inventory/upload \
  -F "file=@test-inventory.csv"
```

### Step 2: Verify Data Upload

Check the database or use the report endpoint to verify data was imported correctly.

### Step 3: Generate Report

After uploading data, generate a report for store ID 1:

```bash
curl -X GET http://localhost:3000/api/store/1/download-report \
  --output BookWorld-Report.pdf
```

Open the PDF to see the formatted report with top books and authors.

## Project Structure

```
bookstore-backend/
├── src/
│   ├── config/
│   │   └── database.ts          # Sequelize configuration
│   ├── entities/
│   │   ├── Store.ts             # Store model
│   │   ├── Author.ts            # Author model
│   │   ├── Book.ts              # Book model
│   │   ├── StoreBook.ts         # StoreBook junction model
│   │   └── index.ts             # Model associations
│   ├── services/
│   │   ├── csv.service.ts       # CSV processing logic
│   │   └── pdf.service.ts       # PDF generation logic
│   ├── routes/
│   │   ├── inventory.routes.ts  # Inventory endpoints
│   │   └── store.routes.ts      # Store endpoints
│   ├── middleware/
│   │   └── error.middleware.ts  # Error handling
│   └── index.ts                 # Application entry point
├── uploads/                     # Uploaded files directory
├── .env                         # Environment variables
├── .gitignore                   # Git ignore rules
├── Dockerfile                   # Docker image definition
├── docker-compose.yml           # Docker orchestration
├── tsconfig.json                # TypeScript configuration
├── package.json                 # Dependencies and scripts
└── README.md                    # This file
```

## Error Handling

The API includes comprehensive error handling:

- **400 Bad Request**: Invalid input (missing file, invalid store ID, etc.)
- **404 Not Found**: Store not found
- **500 Internal Server Error**: Server-side errors with detailed messages in development mode

## Development

### Available Scripts

- `npm run dev` - Start development server with auto-reload
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Run production build

### Database Synchronization

The application uses `sequelize.sync({ alter: true })` which automatically updates the database schema to match the models. For production, consider using migrations instead.

## Docker Configuration

### Dockerfile

The application is containerized using a multi-stage build for optimal image size.

### docker-compose.yml

Includes two services:
- **postgres**: PostgreSQL database
- **backend**: Node.js application

The backend waits for PostgreSQL to be healthy before starting.
