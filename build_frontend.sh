#!/usr/bin/env bash
# Build the frontend for production deployment under /scoliosis/ sub-path
set -e
cd "$(dirname "$0")/frontend"
npm install
npm run build
echo ""
echo "Build complete. Static files are in: $(pwd)/dist/"
echo "Point nginx 'alias' to that path (see nginx config below)."
