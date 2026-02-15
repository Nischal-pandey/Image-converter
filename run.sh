#!/bin/bash
cd /home/runner/workspace/backend && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 &
cd /home/runner/workspace/frontend && npm run dev
