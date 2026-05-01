# Development Guide

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 10+
- Python 3.9+
- A modern web browser with camera access

### Installation

1. **Clone and install dependencies**
   ```bash
   npm install
   ```

2. **Install Python dependencies**
   ```bash
   cd apps/api
   pip install -r requirements.txt
   cd ../..
   ```

3. **Set up environment variables**
   ```bash
   # Backend
   cp apps/api/.env.example apps/api/.env

   # Frontend
   cp apps/web/.env.example apps/web/.env.local
   ```

### Running Development

**Option 1: Run both simultaneously**
```bash
npm run dev
```

This starts:
- FastAPI at `http://localhost:8000`
- Next.js at `http://localhost:3000`

**Option 2: Run separately**
```bash
# Terminal 1: Backend
npm run api

# Terminal 2: Frontend
npm run web
```

---

## 📁 Project Structure Explained

```
gesture-control-smart-home/
├── apps/
│   ├── api/                    # FastAPI backend
│   │   ├── main.py            # FastAPI app entry
│   │   ├── routers/           # Route handlers
│   │   │   ├── devices.py      # GET /devices endpoints
│   │   │   └── control.py      # POST /control endpoints
│   │   ├── models/            # Pydantic request/response models
│   │   ├── services/          # Business logic (device state)
│   │   ├── requirements.txt    # Python dependencies
│   │   └── .env.example        # Example env vars
│   │
│   └── web/                    # Next.js frontend
│       ├── src/
│       │   ├── app/           # App Router pages
│       │   │   ├── page.tsx     # Main dashboard
│       │   │   └── layout.tsx   # Root layout
│       │   ├── components/    # React components
│       │   │   ├── CameraComponent.tsx      # Camera + MediaPipe
│       │   │   ├── DeviceDashboard.tsx      # Device controls
│       │   │   ├── GestureHistory.tsx       # Log of gestures
│       │   │   └── GestureMapper.tsx        # Gesture → Action mapping
│       │   └── lib/           # Utilities
│       │       ├── api.ts      # API client
│       │       └── mediapipe.ts # Gesture detection
│       ├── package.json
│       ├── tailwind.config.ts  # Tailwind theme
│       └── .env.example
│
├── packages/
│   └── ui/                     # Shared UI components (optional)
│
├── turbo.json                  # Turborepo config
├── package.json                # Root workspace
├── README.md
└── DEPLOYMENT.md
```

---

## 🔧 Key Development Tasks

### Adding a New Device

1. **Update FastAPI models** (`apps/api/models/__init__.py`):
   ```python
   # Add device to initial state in DeviceService.__init__
   self.devices["microwave"] = {"state": False, "level": 50}
   ```

2. **Update UI icons** (`apps/web/src/components/DeviceDashboard.tsx`):
   ```typescript
   const deviceIcons: Record<string, string> = {
     microwave: "🔥",
     // ...
   };
   ```

### Adding a New Gesture

1. **Update gesture detection** (`apps/web/src/lib/mediapipe.ts`):
   - Modify `recognizeGesture()` function
   - Add logic to detect new hand pose

2. **Add gesture mapping** (`apps/web/src/components/GestureMapper.tsx`):
   ```typescript
   const gestureActionMap: GestureAction[] = [
     {
       gesture: "new_gesture",
       description: "Do Something",
       action: { device: "light", action: "toggle" },
     },
     // ...
   ];
   ```

3. **Update UI** (`apps/web/src/components/CameraComponent.tsx`):
   ```typescript
   const gestureEmoji: Record<string, string> = {
     new_gesture: "🤘",
     // ...
   };
   ```

### API Development

#### Testing API endpoints

```bash
# Get all devices
curl http://localhost:8000/devices/

# Get single device
curl http://localhost:8000/devices/light

# Toggle device
curl -X POST http://localhost:8000/control/ \
  -H "Content-Type: application/json" \
  -d '{"device": "light", "action": "toggle"}'

# Emergency all off
curl -X POST http://localhost:8000/control/all-off

# Health check
curl http://localhost:8000/health
```

#### Interactive API docs
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### Frontend Development

#### Testing components
- Components use Framer Motion for animations
- Responsive design with Tailwind CSS
- Dark theme by default

#### Building for production
```bash
cd apps/web
npm run build
npm start  # Test production build
```

---

## 🧪 Testing

### Manual Testing Checklist

Camera & Gesture Detection:
- [ ] Camera initializes without errors
- [ ] Hand landmarks appear on screen
- [ ] Gestures detected with confidence > 70%
- [ ] Debounce prevents repeated triggers

API Integration:
- [ ] POST requests send device commands
- [ ] Device states update in dashboard
- [ ] Error handling shows user-friendly messages

Device Control:
- [ ] Toggle works on all devices
- [ ] Level controls (fan, AC, speaker) work
- [ ] All-off gesture works
- [ ] UI updates in real-time

### Browser DevTools

```javascript
// Check API communication
// Open DevTools → Network tab
// Make gesture → see POST request to /control/

// Check console for errors
console.log("Check for MediaPipe initialization errors");
```

---

## 🔄 Git Workflow

```bash
# Create feature branch
git checkout -b feature/new-device

# Make changes
npm run build  # Verify builds work

# Commit
git add .
git commit -m "Add new device support"

# Push and create PR
git push origin feature/new-device
```

---

## 📚 Learn More

- [MediaPipe Hand Landmarker](https://developers.google.com/mediapipe/solutions/vision/hand_landmarker)
- [FastAPI Documentation](https://fastapi.tiangolo.com)
- [Next.js Documentation](https://nextjs.org/docs)
- [Turborepo Guide](https://turbo.build/repo/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion)

---

## 🐛 Debugging

### Common Issues

**Camera not working**
- Browser requires HTTPS in production (localhost works)
- Check browser permissions
- Ensure single camera instance

**Gestures not detected**
- Poor lighting conditions
- Hand not fully visible
- Try increasing confidence threshold
- Check console for MediaPipe errors

**API connection fails**
- Verify FastAPI is running on port 8000
- Check CORS configuration
- Verify API URL in .env.local

**Build fails**
- Clear node_modules: `rm -rf node_modules && npm install`
- Clear Python cache: `cd apps/api && find . -type d -name __pycache__ -exec rm -r {} +`
- Check for TypeScript errors: `npm run build`

---

Happy coding! 🚀
