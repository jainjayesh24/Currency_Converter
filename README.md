# ExchangeFlow - Modern Currency Converter

A modern, full-stack currency converter application with real-time exchange rates, user authentication, and personalized conversion history.

## Tech Stack

### Frontend
- **React** (v19.1.1) - UI library for building interactive user interfaces
- **Vite** (v7.1.7) - Next-generation build tool for faster development
- **TailwindCSS** (v4.1.16) - Utility-first CSS framework for styling
- **PostCSS** & **Autoprefixer** - CSS processing and optimization

### Backend
- **Node.js** - JavaScript runtime environment
- **Express** (v4.18.2) - Web application framework for REST API
- **SQLite3** (v5.1.7) - Embedded relational database
- **JWT** (jsonwebtoken v9.0.2) - Token-based authentication
- **bcryptjs** (v3.0.3) - Secure password hashing
- **CORS** (v2.8.5) - Cross-origin resource sharing middleware
- **cookie-parser** (v1.4.7) - Cookie parsing middleware

### External APIs
- **Frankfurter API** - Free real-time currency exchange rates API

## Features

### Core Features
- **Real-time Currency Conversion** - Convert between 30+ currencies using live exchange rates
- **Currency Swap** - Instantly swap source and target currencies with one click
- **Dark/Light Mode** - Persistent theme toggle for comfortable viewing
- **Conversion History** - Track your recent conversions with timestamps and rates

### User Authentication
- **User Registration & Login** - Secure JWT-based authentication system
- **User Profiles** - Personalized experience with user-specific data
- **Password Security** - Bcrypt password hashing for secure storage

### Advanced Features
- **Favorite Currency Pairs** - Save frequently used pairs for quick access
- **Multi-Currency Converter** - Convert to multiple currencies simultaneously (2-8 currencies)
- **Analytics Dashboard** - Visualize conversion patterns, top currency pairs, and daily activity
- **Persistent Storage** - All data stored in SQLite database with user-specific isolation

## Getting Started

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


## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile (requires JWT)

### Currency Conversion
- `GET /api/currencies` - Get all available currencies
- `POST /api/convert` - Convert currency (body: `{from, to, amount}`)
- `POST /api/convert/multi` - Multi-currency conversion (body: `{from, toCurrencies[], amount}`)

### History & Analytics
- `GET /api/history?limit=10` - Get conversion history
- `GET /api/history/all` - Get all user conversions
- `DELETE /api/history` - Clear conversion history
- `GET /api/stats` - Get database statistics
- `GET /api/analytics` - Get user analytics dashboard (requires JWT)

### Favorites
- `GET /api/favorites` - Get favorite currency pairs (requires JWT)
- `POST /api/favorites` - Add favorite pair (requires JWT)
- `DELETE /api/favorites` - Remove favorite pair (requires JWT)

## Features Showcase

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

## Project Structure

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

