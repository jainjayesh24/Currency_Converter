# Currency Converter - Full Stack Application

A modern, full-stack currency converter application with real-time exchange rates.

## 🏗 Tech Stack

- **Frontend**: React + Vite + TailwindCSS
- **Backend**: Node.js + Express
- **Database**: SQLite (better-sqlite3)
- **API**: Frankfurter.app

## ✨ Features

- 💱 Real-time currency conversion
- 🔄 Swap currencies with one click
- 🌙 Dark/Light mode toggle
- 📊 Conversion history
- 🎨 Clean, modern UI with TailwindCSS
- 💾 SQLite database for storing conversion history

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Install Backend Dependencies**

```bash
cd backend
npm install
```

2. **Install Frontend Dependencies**

```bash
cd frontend
npm install
```

### Running the Application

1. **Start the Backend Server**

```bash
cd backend
npm start
```

2. **Start the Frontend Development Server**

```bash
cd frontend
npm run dev
```


## 📡 API Endpoints

- `GET /api/currencies` - Get all available currencies
- `POST /api/convert` - Convert currency (body: `{from, to, amount}`)
- `GET /api/history?limit=10` - Get conversion history

## 🎨 Features Showcase

### Currency Conversion
- Select from 30+ currencies
- Enter any amount
- Get instant conversion results with exchange rates

### Dark Mode
- Toggle between light and dark themes
- Persistent across sessions

### Conversion History
- View recent conversions
- Stored in SQLite database
- Shows timestamp and exchange rate

## 📁 Project Structure

```
currency-converter/
├── backend/
│   ├── server.js          # Express server
│   ├── database.js        # SQLite database setup
│   ├── package.json
│   └── currency.db        # SQLite database (auto-generated)
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Main React component
│   │   └── index.css      # Tailwind styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
└── README.md
```

## 🛠 Technologies Used

- **React**: UI library
- **Vite**: Build tool
- **TailwindCSS**: Utility-first CSS framework
- **Express**: Web framework for Node.js
- **SQLite3**: SQLite database driver
- **Frankfurter API**: Free currency exchange rates API

## 🚀 Deployment

### Option 1: Render (Recommended - Free)

**Backend:**
1. Sign up at [Render.com](https://render.com)
2. New → Web Service → Connect GitHub repo
3. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Deploy and copy the URL

**Frontend:**
1. Update API URL in `frontend/src/App.jsx`:
   ```javascript
   const API_URL = 'https://your-backend.onrender.com';
   ```
2. New → Static Site
3. Settings:
   - **Root Directory:** `frontend`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
4. Deploy

### Option 2: Railway (Easiest)

1. Visit [Railway.app](https://railway.app)
2. Deploy from GitHub → Select repo
3. Auto-detects both services
4. Deploy!

### Option 3: Local Production Build

**Backend:**
```bash
cd backend
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```
