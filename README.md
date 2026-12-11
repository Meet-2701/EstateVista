# 🏰 EstateVista — Next-Gen Luxury Real Estate Platform

An enterprise-grade, fully renovated full-stack MERN real estate application with a modern UI/UX design system inspired by **Linear**, **Airbnb Luxe**, and **shadcn/ui**.

---

## 🌟 What's New & Upgraded

- **✨ Modern Design System:** Built with Tailwind CSS v3.4+, Radix UI primitives (`shadcn/ui`), Plus Jakarta Sans & Inter typography.
- **🌓 Dark / Light Theme Engine:** Smooth theme switching with system detection and persistence via `next-themes`.
- **⚡ Micro-Interactions & Motion:** Fluid animations, hover-lift cards, scale transitions, and page load animations powered by `Framer Motion`.
- **🏠 Interactive Mortgage & Financing Estimator:** Real-time amortization modeling, down payment sliders, and interest calculation directly on property detail pages.
- **📱 Responsive Mobile Drawer & Navbar:** Floating glassmorphic header with dynamic route indicators, expandable search, and mobile sliding menu.
- **🖼️ Multi-Image Hero Gallery:** Image stage with thumbnail switcher, badge overlays, and fast cloud delivery.
- **🔍 Advanced Multi-Filter Search Engine:** Filter by keyword, contract intent (Rent/Sale), parking, furnishings, discounted offers, and sorting by recency or price.
- **🛡️ Hardened Backend:** JWT authentication with 30-day bounded cookies, HTTP rate limiting, compression middleware, and health-check monitoring endpoint (`/api/health`).
- **🔔 Sonner Toast System:** Rich notification toasts for actions, clipboard copying, and error handling.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 18 + Vite (SWC)
- **Styling:** Tailwind CSS + Radix UI Primitives (shadcn/ui)
- **State Management:** Redux Toolkit + Redux Persist
- **Animation:** Framer Motion
- **Icons:** Lucide React
- **Notifications:** Sonner
- **Theme:** next-themes

### Backend
- **Server:** Node.js + Express (ES Modules)
- **Database:** MongoDB + Mongoose
- **Auth:** JWT (httpOnly Cookies) + bcryptjs + Google OAuth (Firebase)
- **Security & Ops:** express-rate-limit, cors, compression, morgan
- **Media Upload:** Firebase Cloud Storage

---

## 🚀 Quick Start (Local Development)

### 1. Install Dependencies
```bash
# Install server dependencies
npm install

# Install client dependencies
cd client
npm install --legacy-peer-deps
cd ..
```

### 2. Environment Variables

Create a `.env` in the root folder:
```env
MONGO="your_mongodb_connection_string"
JWT_SECRET="your_jwt_secret_key"
PORT=3000
NODE_ENV="development"
```

Create a `client/.env` file:
```env
VITE_FIREBASE_API_KEY="your_firebase_api_key"
```

### 3. Run Development Servers
```bash
# Start backend server
npm run dev

# In another terminal, start client
cd client
npm run dev
```

---

## 🚢 Production Deployment (Render)

This application is packaged to be deployed as a single Web Service on [Render](https://render.com) or [Railway](https://railway.app):

1. **Push your code** to GitHub.
2. Go to [Render Dashboard](https://dashboard.render.com/) → **New Web Service**.
3. Select your GitHub repository.
4. Set the following settings:
   - **Environment:** `Node`
   - **Build Command:** `npm run build`
   - **Start Command:** `npm start`
5. Under **Environment Variables**, add:
   - `MONGO` = your MongoDB Atlas connection string
   - `JWT_SECRET` = your secret string (e.g. `supersecretkey123!`)
   - `NODE_ENV` = `production`
6. Click **Deploy Web Service**! Render will automatically install dependencies, build the Vite frontend into `client/dist`, and launch the Express production server.
