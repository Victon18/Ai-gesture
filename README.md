# Gesture Control Smart Home

Full-stack monorepo for gesture-based smart home control using Turborepo.

## 📁 Project Structure

```
.
├── apps/
│   ├── web/              # Next.js frontend
│   └── api/              # FastAPI backend
├── packages/
│   └── ui/               # Shared UI components
├── turbo.json
└── package.json
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 10+
- Python 3.9+

### Installation

```bash
# Install dependencies
npm install

# Install Python dependencies for FastAPI
cd apps/api
pip install -r requirements.txt
cd ../..
```

### Development

Run both frontend and backend:
```bash
npm run dev
```

Or run individually:
```bash
npm run api      # FastAPI backend on http://localhost:8000
npm run web      # Next.js frontend on http://localhost:3000
```

## 🎯 Features

- **Frontend**: Real-time gesture detection using MediaPipe in browser
- **Gestures**: Fist, open palm, thumb up/down for device control
- **Backend**: FastAPI REST API for device state management
- **Dark Theme**: Beautiful dark UI with Tailwind CSS
- **Mobile Responsive**: Works on desktop and mobile browsers
- **No Server-Side Camera**: All vision processing happens in browser only

## 📝 Environment Setup

See `.env.example` files in `apps/web` and `apps/api` for configuration.

## 🐳 Deployment

### FastAPI to Railway
```bash
cd apps/api
# Push to Railway using Railway CLI
railway up
```

### Next.js Frontend
Deploy to Vercel or any static hosting.

## 🔒 Architecture Principles

✅ Frontend handles camera and gesture detection
✅ Backend provides REST API for device control
✅ NO OpenCV or server-side vision processing
✅ Pure FastAPI (Railway compatible)
✅ TypeScript throughout

## 📚 Learn More

- [Turborepo](https://turbo.build)
- [Next.js](https://nextjs.org)
- [FastAPI](https://fastapi.tiangolo.com)
- [MediaPipe](https://google.github.io/mediapipe)
