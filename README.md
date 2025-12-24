# Simple AWS S3 integration in NestJS

A NestJS REST API for managing file storage with AWS S3. This service provides endpoints to upload, list, and delete
files stored in an S3 bucket.

## Features

- Upload image files (PNG, JPEG, JPG) to S3
- List all files in the S3 bucket
- Delete files from S3

## API Endpoints

- `GET /storage` - Get all files in the bucket
- `POST /storage` - Upload a file (multipart/form-data with 'file' field)
- `DELETE /storage/:key` - Delete a file by its key

## Environment Variables

- `S3_BUCKET` - S3 bucket name
- `S3_REGION` - AWS region
- `S3_ACCESS_KEY` - AWS access key ID
- `S3_SECRET_KEY` - AWS secret access key

## Getting Started

```bash
# Install dependencies
pnpm install

# Start development server
pnpm start:dev
```

## Running with Docker

### Prerequisites

Create a `.env` file in the root directory with the following variables:

```
S3_BUCKET=your-bucket-name
S3_REGION=your-aws-region
S3_ACCESS_KEY=your-access-key
S3_SECRET_KEY=your-secret-key
```

### Using Docker Compose

```bash
# Build and start the container
docker-compose up --build

# Run in detached mode
docker-compose up -d

# Stop the container
docker-compose down
```

The API will be available at `http://localhost:3000`

### Using Docker directly

```bash
# Build the image
docker build -t nestjs-s3 .

# Run the container
docker run -p 3000:3000 --env-file .env nestjs-s3
```