# Image Type Converter

## Overview
A web application for converting images between formats (PNG, JPEG, WebP, AVIF, TIFF). Built with a FastAPI Python backend and React + TypeScript + Tailwind CSS frontend.

## Architecture
- **Backend**: FastAPI + Uvicorn (port 8000), image processing via Pillow
- **Frontend**: React + Vite + TypeScript + Tailwind CSS v4 (port 5000)
- Frontend proxies `/api` requests to the backend via Vite config

## Project Structure
```
backend/
  app/
    __init__.py
    main.py        - FastAPI app with endpoints
    converter.py   - Image conversion logic using Pillow
    config.py      - Constants and configuration
  tests/
frontend/
  src/
    App.tsx         - Main application component
    api.ts          - API client functions
    types.ts        - TypeScript type definitions
    components/
      DropZone.tsx          - Drag-and-drop file upload
      FilePreview.tsx       - Uploaded file thumbnails
      ConversionSettings.tsx - Format/quality/resize options
      ResultsPanel.tsx      - Download converted files
      Toast.tsx             - Toast notifications
run.sh              - Script to start both backend and frontend
```

## API Endpoints
- `GET /api/health` - Health check
- `POST /api/convert` - Convert images (multipart form: files, target_format, quality, resize_width, resize_height, preserve_metadata)
- `GET /api/download/{file_id}` - Download converted image
- `POST /api/download-zip` - Download multiple files as zip

## Key Notes
- TypeScript uses `verbatimModuleSyntax: true` - all type imports MUST use `import type`
- Tailwind CSS v4 with `@tailwindcss/vite` plugin
- Max upload: 20MB per file
- Supported formats: PNG, JPEG, WebP, AVIF, TIFF (input also accepts BMP, GIF)

## Recent Changes
- Initial build: Feb 15, 2026
