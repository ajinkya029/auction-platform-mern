# Bidly: Online Auction Platform

![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-6-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-8-880000?style=for-the-badge&logo=mongoose&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-gold?style=for-the-badge)

A full-stack online auction platform built with the MERN stack. Users can list items, place bids in real time, track their bidding activity, and browse live and ended auctions through a clean, dark, gallery-style interface.

---

## Screenshots

### Home / Browse

![Home page](/screenshots/home.png)

### Auction Details

![Auction detail](/screenshots/auction-detail.png)

### Login

![Login page](/screenshots/login.png)

### Register

![Register page](/screenshots/register.png)

### Create Listing

![Create listing](/screenshots/create-listing.png)

### Dashboard

![Dashboard](/screenshots/dashboard.png)

---

## Features

**Authentication**

- User registration and login with bcrypt-hashed passwords
- JWT-based sessions (7-day expiry) with session restore on page reload
- Protected routes for creating listings and viewing the dashboard

**Auctions**

- Create listings with title, description, category, starting price, end date, and an optional image URL
- Auto-computed status (`live` or `ended`) based on the end time
- Browse with search, category filters, and status filters

**Bidding**

- Enforces minimum bid rules (starting price for the first bid, then current price plus $1)
- Prevents bidding on your own listings and on closed auctions
- Quick-bid buttons (+$10, +$50, +$100)
- Full bid history with bidder names and timestamps
- Auction page refreshes every 5 seconds to show new bids

**Dashboard**

- **Selling:** all auctions you have listed
- **Bidding:** auctions you've bid on, marked as Leading, Outbid, Won, or Lost

**Developer experience**

- Seed script with demo users and sample auctions (live, ended, with and without bids)
- Vite dev server with API proxy, so no CORS setup is needed in development

---

## Tech Stack

| Layer    | Technology                                      |
| -------- | ----------------------------------------------- |
| Frontend | React 18, React Router 6, Vite, Axios           |
| Backend  | Node.js, Express 5                              |
| Database | MongoDB with Mongoose 8                         |
| Auth     | JSON Web Tokens, bcryptjs                       |
| Styling  | Custom CSS with CSS variables (no UI framework) |

---

## Project Structure

```
auction-platform-mern/
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── App.jsx          # Routes and navbar
│   │   ├── auth.jsx         # Auth context and provider
│   │   ├── api.js           # Axios instance with auth header
│   │   ├── pages.jsx        # All page components
│   │   ├── main.jsx         # App entry point
│   │   └── styles.css       # Global styles
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── server/                  # Express API
│   ├── index.js             # Server entry point and error handling
│   ├── models.js            # User and Auction Mongoose schemas
│   ├── routes.js            # Auth, auction, bid, and dashboard routes
│   ├── seed.js              # Demo data seeder
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or later
- [MongoDB](https://www.mongodb.com/try/download/community) running locally, or a [MongoDB Atlas](https://www.mongodb.com/atlas) connection string

### 1. Clone the repository

```bash
git clone https://github.com/ajinkya029/auction-platform-mern.git
cd auction-platform-mern
```

### 2. Set up the backend

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/auction_platform
JWT_SECRET=replace_with_a_long_random_string
PORT=5000
```

Seed the database and start the API:

```bash
npm run seed
npm run dev
```

The API runs at `http://localhost:5000`.

### 3. Set up the frontend

Open a new terminal:

```bash
cd client
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

---

## Demo Accounts

All seeded accounts use the password `password123`.

| Name         | Email             |
| ------------ | ----------------- |
| Alice Morgan | alice@example.com |
| Bob Chen     | bob@example.com   |
| Carla Diaz   | carla@example.com |

---

## Available Scripts

**Server (`/server`)**

| Command        | Description                                     |
| -------------- | ----------------------------------------------- |
| `npm run dev`  | Start the API with auto-restart on file changes |
| `npm start`    | Start the API in production mode                |
| `npm run seed` | Clear the database and load demo data           |

**Client (`/client`)**

| Command           | Description                          |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the Vite dev server            |
| `npm run build`   | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |

---

## API Reference

Base URL: `/api`. Protected routes require the header `Authorization: Bearer <token>`.

### Auth

| Method | Endpoint         | Auth | Description                                |
| ------ | ---------------- | ---- | ------------------------------------------ |
| POST   | `/auth/register` | No   | Create an account. Returns token and user. |
| POST   | `/auth/login`    | No   | Log in. Returns token and user.            |
| GET    | `/auth/me`       | Yes  | Get the current user.                      |

### Auctions

| Method | Endpoint             | Auth | Description                                                                      |
| ------ | -------------------- | ---- | -------------------------------------------------------------------------------- |
| GET    | `/auctions`          | No   | List auctions. Query params: `search`, `category`, `status` (`live` or `ended`). |
| GET    | `/auctions/:id`      | No   | Get one auction with bid history.                                                |
| POST   | `/auctions`          | Yes  | Create a listing.                                                                |
| POST   | `/auctions/:id/bids` | Yes  | Place a bid. Body: `{ "amount": 1200 }`.                                         |

### Dashboard

| Method | Endpoint       | Auth | Description                                      |
| ------ | -------------- | ---- | ------------------------------------------------ |
| GET    | `/my/auctions` | Yes  | Auctions you are selling.                        |
| GET    | `/my/bids`     | Yes  | Auctions you have bid on, with a `leading` flag. |

---

## Data Models

**User:** `name`, `email` (unique), `password` (hashed, not returned by default), timestamps.

**Auction:** `title`, `description`, `category`, `image`, `startingPrice`, `currentPrice`, `seller`, `endsAt`, embedded `bids[]`, timestamps. The `status` field is a virtual that returns `live` or `ended`.

**Bid (embedded):** `bidder`, `amount`, timestamps.

---

## Future Improvements

- Real-time bid updates with Socket.IO
- Image file uploads (Cloudinary or S3)
- Email notifications for outbids and auction endings
- Watchlist and auto-bidding (proxy bids)
- Admin panel for moderating listings
- Payment integration for winning bidders

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m "Add your feature"`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## 👨‍💻 Author

**Ajinkya Dhatrak**

GitHub: [@ajinkya029](https://github.com/ajinkya029)

---

⭐ If you find this project useful, consider giving it a star!
