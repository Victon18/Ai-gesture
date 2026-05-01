# Deployment Guide

## 🚀 Deploying to Railway

### FastAPI Backend

Railway makes it easy to deploy FastAPI apps!

#### Step 1: Connect Repository
1. Go to [railway.app](https://railway.app)
2. Create an account / log in
3. Click "Create New Project"
4. Select "Deploy from GitHub"
5. Connect your GitHub account and select this repository

#### Step 2: Configure Backend
1. Add service from template → Python
2. Configure environment variables in Railway dashboard:
   ```
   PORT=8000
   FRONTEND_URL=https://your-frontend.vercel.app
   ```

#### Step 3: Set Start Command
Railway will auto-detect FastAPI, but you can verify in `apps/api/package.json`:
```bash
npm start
```

which runs:
```bash
uvicorn main:app --host 0.0.0.0 --port $PORT
```

#### Step 4: Deploy
Push to main branch - Railway will auto-deploy!

API will be available at:
```
https://your-project.up.railway.app
```

---

## 🌍 Deploying Next.js Frontend

### Option A: Vercel (Recommended)

1. Go to [vercel.com](https://vercel.com)
2. Click "Import Project"
3. Select your GitHub repository
4. Configure build:
   - **Root Directory**: `apps/web`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
5. Add environment variable:
   ```
   NEXT_PUBLIC_API_URL=https://your-api.up.railway.app
   ```
6. Click Deploy!

### Option B: Netlify

1. Go to [netlify.com](https://netlify.com)
2. Connect Git repository
3. Set build settings:
   - **Base Directory**: `apps/web`
   - **Build Command**: `npm run build && npm run export` (if static export)
   - **Publish Directory**: `.next`
4. Deploy!

### Option C: Self-Hosted

```bash
cd apps/web
npm run build
npm start
```

---

## 🔐 Environment Variables (Production)

### Backend (`apps/api/.env`)
```
PORT=8000
FRONTEND_URL=https://your-frontend-domain.com
LOG_LEVEL=info
```

### Frontend (`apps/web/.env.production`)
```
NEXT_PUBLIC_API_URL=https://your-api.up.railway.app
```

---

## 📋 Pre-Deployment Checklist

- [ ] No OpenCV or `cv2` imports anywhere
- [ ] MediaPipe only in browser/frontend
- [ ] All environment variables set
- [ ] Frontend connects to backend API
- [ ] CORS configured correctly on backend
- [ ] Camera access works in browser
- [ ] Gestures detect and send API requests
- [ ] Device states update in real-time

---

## 🐛 Troubleshooting

### API not connecting
- Check CORS origin matches frontend URL
- Verify `FRONTEND_URL` env var
- Check network requests in browser DevTools

### Gestures not detected
- Ensure good lighting
- Make clear hand gestures
- Check browser console for MediaPipe errors
- Verify camera permissions granted

### Railway deployment fails
- Check `requirements.txt` has all dependencies
- Ensure no system-level dependencies (OpenCV, etc.)
- Check logs in Railway dashboard

---

## 📊 Monitoring

### Railway
- Dashboard shows real-time logs
- Monitor CPU, memory, and request counts
- Set alerts for errors

### Vercel
- Real-time analytics in dashboard
- Error tracking and alerts
- Edge function analytics

---

Happy deploying! 🎉
