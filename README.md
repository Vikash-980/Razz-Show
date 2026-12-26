# Razz Shows

Razz Shows is a movie discovery and ticket-booking platform. Browse movies and upcoming releases, view movie details and trailers, choose a showtime and seats, and book tickets. An admin area is available for managing shows and bookings.

**Live demo:** [razz-show.vercel.app](https://razz-show.vercel.app/)

## Screenshots

| Home page | Movie details |
|:---:|:---:|
| <img src="docs/screenshots/home-page.png" alt="Razz Shows home page" width="100%"> | <img src="docs/screenshots/movie-details.png" alt="Movie details page" width="100%"> |

| Seat selection | Admin - add a show |
|:---:|:---:|
| <img src="docs/screenshots/seat-selection.png" alt="Movie seat selection page" width="100%"> | <img src="docs/screenshots/admin-add-show.png" alt="Admin add shows page" width="100%"> |

## Features

- Browse movies, movie details, trailers, and upcoming releases.
- View showtimes and locations, then select seats for a booking.
- Sign in with Clerk, save favorite movies, and view bookings.
- Pay for bookings through Stripe Checkout.
- Admin dashboard for shows, bookings, upcoming movies, and booking metrics.
- Responsive interface for desktop and mobile screens.

## Tech stack

- **Frontend:** React, Vite, React Router, Tailwind CSS
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Authentication:** Clerk
- **Movie data:** TMDB
- **Payments:** Stripe Checkout
- **Deployment:** Vercel (frontend) and Render (backend)

## Run locally

### Requirements

- Node.js and npm
- A MongoDB connection string
- Clerk and TMDB credentials
- Stripe credentials for testing checkout

### 1. Clone the repository

```powershell
git clone https://github.com/Vikash-980/Razz-Show.git
cd Razz-Show
```

### 2. Configure and run the backend

In a terminal from the repository root:

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Add the required values to `server/.env`, including `MONGODB_URI`, `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, and `TMDB_API_KEY`. Configure Stripe, Inngest, and email variables as needed for those services.

Start the backend:

```powershell
npm run dev
```

### 3. Configure and run the frontend

In a second terminal from the repository root:

```powershell
cd client
npm install
Copy-Item .env.example .env
```

Set `VITE_CLERK_PUBLISHABLE_KEY` in `client/.env`. For local development, `VITE_BASE_URL` should point to `http://localhost:3000`.

Start the frontend:

```powershell
npm run dev
```

The `.env.example` files list all supported configuration variables. Never commit `.env` files or expose server secrets in frontend variables.

## Deployment

- **Backend on Render:** Set the root directory to `server`, the build command to `npm ci`, and the start command to `npm start`. Add the required variables from `server/.env.example` in the Render environment settings.
- **Frontend on Vercel:** Set the root directory to `client` and configure the variables from `client/.env.example`. Set `VITE_BASE_URL` to the deployed backend URL.

## Project structure

```text
Razz-Show/
├── client/
│   ├── public/                 # Static assets
│   └── src/
│       ├── components/         # Shared UI components
│       ├── context/            # App-wide state
│       ├── lib/                # Formatting helpers
│       └── pages/              # User and admin pages
├── docs/
│   └── screenshots/            # README screenshots
└── server/
    ├── configs/                # Database and service configuration
    ├── controllers/            # API handlers
    ├── inngest/                # Background/event functions
    ├── middleware/             # Authentication middleware
    ├── models/                 # Mongoose models
    └── routes/                 # Express API routes
```

## 📞 Contact & Support

<div align="left">
  <p><strong>Author:</strong> Vikash Kumar</p>
  <p><strong>Institution:</strong> Jagannath University, Jaipur, Rajasthan, India</p>

  <a href="https://linkedin.com/in/vikashkr980" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn">
  </a>
  <a href="https://github.com/Vikash-980" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white" alt="GitHub">
  </a>

  <blockquote><em>Note: If you are interested in collaborating on this project or have any queries, feel free to reach out via any of the platforms above. 🚀</em></blockquote>
</div>

<br>

<div align="center">
  <i>Built with ❤️ &amp; Code. If you find this useful, please give it a ⭐!</i>
</div>
