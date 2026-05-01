# Quick Start Guide

## 🎯 Get Running in 5 Minutes

### 1. Install Dependencies
```bash
npm install
cd apps/api && pip install -r requirements.txt && cd ../..
```

### 2. Configure Environment
```bash
# Backend
cd apps/api
echo "FRONTEND_URL=http://localhost:3000" > .env
cd ../..

# Frontend
cd apps/web
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
cd ../..
```

### 3. Start Development
```bash
npm run dev
```

This starts both:
- 🖥️ Frontend: http://localhost:3000
- 🔌 API: http://localhost:8000

### 4. Open in Browser
Go to **http://localhost:3000** and:
1. Allow camera access
2. Make hand gestures near camera
3. See devices respond in real-time!

---

## 🎮 Try These Gestures

| Gesture | Action | Result |
|---------|--------|--------|
| ✊ **Fist** | Closed hand | Toggles Light |
| ✋ **Open Palm** | All fingers spread | ALL Devices OFF |
| 👍 **Thumb Up** | Thumb pointing up | Increase Fan Speed |
| 👎 **Thumb Down** | Thumb pointing down | Decrease Fan Speed |

---

## 📊 API Endpoints

### Get Devices
```bash
GET http://localhost:8000/devices/
```

### Control Device
```bash
POST http://localhost:8000/control/
{
  "device": "light",
  "action": "toggle"
}
```

### Emergency All Off
```bash
POST http://localhost:8000/control/all-off
```

### Interactive Docs
Visit: http://localhost:8000/docs

---

## 🧠 How It Works

```
┌─────────────────────────────────────────────────────────────┐
│                      BROWSER (Frontend)                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  🎥 Camera Feed                                      │  │
│  │  • getUserMedia() gets video stream                 │  │
│  │  • MediaPipe detects hand landmarks                │  │
│  │  • Gesture recognized (Fist, Palm, etc)            │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                   │
│                          ▼                                   │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  📲 Gesture Detection                                │  │
│  │  • Analyzes hand landmarks                          │  │
│  │  • Calculates confidence score                      │  │
│  │  • Debounces to prevent repeats                     │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                          │
                    REST API (HTTP)
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    SERVER (FastAPI)                         │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  ⚙️ Device Management                                │  │
│  │  • In-memory device state (Light, Fan, TV, etc)     │  │
│  │  • Processes control requests                       │  │
│  │  • Returns device status                            │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                   │
│                          ▼                                   │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  📤 Response                                         │  │
│  │  { "device": "light", "state": true, "level": 50 }  │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
           Browser updates UI in real-time
```

---

## ✅ What's Included

- ✅ **Turborepo** monorepo with workspaces
- ✅ **Next.js** frontend with dark theme
- ✅ **MediaPipe** browser-based gesture detection
- ✅ **FastAPI** backend for device management
- ✅ **Tailwind CSS** responsive design
- ✅ **Framer Motion** smooth animations
- ✅ **TypeScript** throughout
- ✅ **CORS** configured properly
- ✅ **Railway-ready** backend
- ✅ **Vercel-ready** frontend

---

## ⚙️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Monorepo** | Turborepo |
| **Frontend** | Next.js 14, React 18, TypeScript |
| **Styling** | Tailwind CSS |
| **Animations** | Framer Motion |
| **Gestures** | MediaPipe (JavaScript) |
| **Backend** | FastAPI, Uvicorn |
| **API Client** | Axios |

---

## 🚀 Deployment

### Backend to Railway
```bash
# Railway CLI
railway up
```

### Frontend to Vercel
```bash
# Vercel CLI
vercel
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

---

## 📚 Learn More

- [DEVELOPMENT.md](./DEVELOPMENT.md) - Detailed development guide
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Production deployment
- [FastAPI Docs](http://localhost:8000/docs) - Interactive API explorer

---

## 🆘 Troubleshooting

**Camera not working?**
- Check browser permissions
- Ensure HTTPS on production
- Check console for errors

**Gestures not detected?**
- Good lighting is important
- Make clear hand gestures
- Check MediaPipe initialization in console

**API not responding?**
- Verify FastAPI is running on 8000
- Check CORS settings
- Verify `NEXT_PUBLIC_API_URL` env var

---

**Happy coding!** 🎉 Make amazing gesture-controlled apps!
