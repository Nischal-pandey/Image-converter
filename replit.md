# Image Type Converter - Project Documentation

## File Structure
The project follows a modern decoupled architecture:

```text
/                       # Root directory
├── backend/            # Python FastAPI Backend
│   ├── app/            # Application source code
│   │   ├── config.py   # Global settings & limits
│   │   ├── converter.py# Image processing (Pillow)
│   │   └── main.py     # API Endpoints & UUID management
│   ├── uploads/        # Temporary storage for uploads (auto-created)
│   └── outputs/        # Temporary storage for conversions (auto-created)
├── frontend/           # React + TypeScript Frontend
│   ├── src/            # Source code
│   │   ├── components/ # Reusable UI components
│   │   ├── api.ts      # Backend communication logic
│   │   ├── App.tsx     # Main application shell
│   │   └── types.ts    # Shared TypeScript interfaces
│   ├── vite.config.ts  # Build and proxy configuration
│   └── tailwind.config.js # Styling configuration (v4)
├── run.sh              # Unified startup script
└── replit.md           # Project architecture documentation
```

## How to Connect (Frontend to Backend)
The application uses a **Proxy Pattern** for local development and a direct URL approach for production:

1.  **Development Proxy**: 
    - The `frontend/vite.config.ts` defines a proxy rule: `'/api' -> 'http://localhost:8000'`.
    - This allows the React app to call `/api/convert` without dealing with CORS or full URLs locally.
    - `run.sh` starts the backend on port 8000 and the frontend on port 5000 simultaneously.

2.  **API Client**:
    - `frontend/src/api.ts` handles all HTTP requests using `XMLHttpRequest` (for progress tracking) and `fetch`.
    - It uses relative paths (`/api/...`) which Vite resolves to the backend during development.

3.  **Production Deployment**:
    - The `replit.deploy` config builds the frontend and serves it.
    - In production, the backend and frontend are often served from the same origin or via an environment variable.

## Technical Flow
1.  **Selection**: User selects/drags images in `DropZone.tsx`.
2.  **Upload**: `App.tsx` calls `convertImages` in `api.ts`.
3.  **Processing**: FastAPI receives the multipart form, `converter.py` uses Pillow to transform the image, and a UUID is generated.
4.  **Download**: The frontend receives download URLs for the processed files.
