# GlamSlot Client

<p align="center">
  <strong>A Premium Salon Appointment Booking Platform</strong>
  <br />
  Discover services, book appointments, and enjoy a seamless salon experience.
</p>

<p align="center">
  <a href="https://glamslot-client-alpha.vercel.app/" target="_blank" rel="noopener noreferrer">Live Website</a> ·
  <a href="https://github.com/gazishawon999/glamslot-client" target="_blank" rel="noopener noreferrer">Client Repository</a> ·
  <a href="https://github.com/gazishawon999/glamslot-server" target="_blank" rel="noopener noreferrer">Server Repository</a>
  <br />
  <a href="https://glamslot-server.onrender.com/api/health" target="_blank" rel="noopener noreferrer">API Health Check</a> ·
  <a href="docs/Assignment-Requirements.pdf">Assignment Requirements</a>
</p>

---

## Overview

**GlamSlot** is a modern salon appointment booking platform designed to make discovering salon services and managing appointments simple and convenient.

Customers can explore available services, book appointments, manage their profiles, and complete payments securely through Stripe Checkout. Administrators can manage salon services, appointments, users, and successful payment transactions through a dedicated dashboard.

This repository contains the **frontend application** of GlamSlot. It communicates with a separate Express and Better Auth backend maintained in the `glamslot-server` repository.

## Live Deployment

| Application      | URL                                                                 |
| ---------------- | ------------------------------------------------------------------- |
| Frontend         | [GlamSlot Live Website](https://glamslot-client-alpha.vercel.app/)  |
| Backend API      | [GlamSlot API](https://glamslot-server.onrender.com)                |
| API Health Check | [Check API Status](https://glamslot-server.onrender.com/api/health) |
| Client GitHub    | [glamslot-client](https://github.com/gazishawon999/glamslot-client) |
| Server GitHub    | [glamslot-server](https://github.com/gazishawon999/glamslot-server) |

### Deployment Architecture

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas
- Payment Gateway: Stripe Checkout
- Image Hosting: ImgBB

## Original Assignment Reference

The project was developed based on the original assignment requirements.

[View Original Assignment PDF](docs/Assignment-Requirements.pdf)

The PDF contains the original 22-page assignment document. A video reference (`A9_CAT_002.mp4`) was also mentioned during the project but was unavailable. Therefore, no video-only requirements are claimed or implemented.

## Features

### Public Experience

- Premium salon homepage with featured services and category highlights.
- Browse available services with search and category filtering.
- Sort services by price or newest.
- Pagination and individual service detail pages.
- Account creation CTA displayed only to logged-out visitors.

### Authentication & Authorization

- Email and password registration and login.
- Google authentication through Better Auth.
- Protected customer and administrator routes.
- Role-based access control.
- Blocked-account detection and automatic sign-out.
- Friendly validation and authentication error messages.

### Customer Dashboard

- Personalized dashboard with booking and payment statistics.
- View appointment history and appointment details.
- Cancel eligible pending appointments.
- Manage profile information, phone number, and profile image.
- Book appointments directly from service detail pages.
- Hourly appointment slots from 10:00 AM to 8:00 PM.
- Server-side date and booking validation.

### Online Payments

- Stripe-hosted Checkout integration.
- Pay Now option for confirmed, unpaid appointments.
- Payment success verification through the backend.
- Automatic status verification with polling and manual refresh fallback.
- Dedicated payment success and cancellation pages.

### Admin Dashboard

- Dashboard overview and salon statistics.
- Create, edit, and deactivate salon services.
- Upload service images through the backend.
- View, confirm, and cancel appointments.
- Search, block, and unblock users.
- View successful payment transactions with search and pagination.
- Manage administrator profile information.

## Technology Stack

| Technology     | Version / Purpose               |
| -------------- | ------------------------------- |
| Next.js        | 16.5.2 – App Router             |
| React          | 19.3.1                          |
| Language       | JavaScript (JSX)                |
| Styling        | Tailwind CSS 4.3.3              |
| Fonts          | Cormorant Garamond & Manrope    |
| Authentication | Better Auth React Client 1.7.30 |
| Notifications  | React Toastify 11.2             |
| Linting        | ESLint 10                       |
| Deployment     | Vercel                          |

## Project Structure

```text
glamslot-client/
├── docs/
│   └── Assignment-Requirements.pdf
├── public/
├── src/
│   ├── app/
│   │   ├── services/
│   │   ├── sign-in/
│   │   ├── sign-up/
│   │   ├── payment/
│   │   └── dashboard/
│   │       ├── customer/
│   │       └── admin/
│   ├── components/
│   │   ├── admin/
│   │   ├── appointments/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── home/
│   │   ├── layout/
│   │   ├── payment/
│   │   ├── profile/
│   │   ├── providers/
│   │   ├── services/
│   │   └── ui/
│   ├── constants/
│   └── lib/
├── .env.example
├── next.config.mjs
└── package.json
```

## Getting Started

### Prerequisites

- Node.js (a current LTS release is recommended).
- npm.
- The GlamSlot backend API running locally or a deployed API endpoint.

### Installation

Clone the client repository:

```bash
git clone https://github.com/gazishawon999/glamslot-client.git
cd glamslot-client
npm install
```

Create your local environment file:

```powershell
Copy-Item .env.example .env.local
```

Configure the environment variables before starting the application.

### Environment Variables

The frontend reads API configuration from `src/lib/env.js`.

Create a `.env.local` file in the client project root:

```env
# Backend API URL (local development)
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Optional API URL fallback
# NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api

# Optional Better Auth endpoint override
# NEXT_PUBLIC_AUTH_BASE_URL=http://localhost:5000/api/auth
```

| Variable                    | Required    | Description                              |
| --------------------------- | ----------- | ---------------------------------------- |
| `NEXT_PUBLIC_API_URL`       | Recommended | Backend API base URL, including `/api`.  |
| `NEXT_PUBLIC_API_BASE_URL`  | Optional    | Fallback API base URL.                   |
| `NEXT_PUBLIC_AUTH_BASE_URL` | Optional    | Overrides the Better Auth endpoint base. |

If no API variables are configured, the application falls back to `http://localhost:5000/api`.

**Important Security Notes:**

- The frontend only requires public API configuration values.
- Do not put MongoDB credentials, Google OAuth secrets, Stripe secret keys, Stripe webhook secrets, or ImgBB API keys in the client environment file.
- All private credentials must be configured in the backend environment.
- Never commit `.env.local` or any file containing real credentials to GitHub.

For backend environment configuration and required secrets, see the [Server Repository](https://github.com/gazishawon999/glamslot-server).

### Run Locally

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

Make sure the backend API is running separately.

## Available Scripts

| Command         | Description                  |
| --------------- | ---------------------------- |
| `npm run dev`   | Start the development server |
| `npm run build` | Create a production build    |
| `npm run start` | Start the production server  |
| `npm run lint`  | Run ESLint                   |

There is currently no automated test script in this repository. The built-in quality checks are linting and production build verification.

## Authentication & API Integration

- `AuthProvider` manages authentication state and exposes the `useAuth()` hook.
- Better Auth handles session management and authentication cookies.
- API requests are handled through the shared `apiFetch` utility in `src/lib/api.js`.
- The API client attaches Better Auth JWT access tokens as Bearer tokens.
- Access tokens are kept in memory rather than `localStorage`.
- Feature-specific API modules are organized under `src/lib/`.
- Route guards protect customer and administrator dashboard pages.
- Backend authorization independently verifies JWTs and user roles.

## Application Routes

### Public Routes

| Route            | Description           |
| ---------------- | --------------------- |
| `/`              | Homepage              |
| `/services`      | Browse salon services |
| `/services/[id]` | Service details       |
| `/sign-in`       | User login            |
| `/sign-up`       | Account registration  |

### Payment Routes

| Route              | Description                      |
| ------------------ | -------------------------------- |
| `/payment/success` | Payment success verification     |
| `/payment/cancel`  | Payment cancellation information |

### Customer Dashboard

Base route: `/dashboard/customer`

- Overview
- `/appointments`
- `/appointments/[id]`
- `/profile`

### Admin Dashboard

Base route: `/dashboard/admin`

- Overview
- `/services`
- `/services/new`
- `/services/[id]/edit`
- `/appointments`
- `/appointments/[id]`
- `/users`
- `/transactions`
- `/profile`

Dashboard routes are protected by frontend route guards for user experience. Actual authorization is enforced by the backend API.

## Deployment

The frontend is deployed on **Vercel**, while the backend API is hosted on **Render**.

The production frontend uses a same-origin API proxy to communicate with the backend. This approach helps maintain first-party authentication cookie behavior between the frontend and backend.

### Production Configuration

The following frontend environment variables are configured in Vercel:

```env
NEXT_PUBLIC_API_URL=https://glamslot-client-alpha.vercel.app/api
API_PROXY_DESTINATION=https://glamslot-server.onrender.com
```

The `next.config.mjs` rewrite configuration forwards `/api/*` requests to the API server.

The Stripe webhook must be configured directly on the backend host, not through the frontend proxy.

For production deployment, ensure that:

- Backend `CLIENT_URL` matches the deployed frontend origin.
- Better Auth trusted origins include the production frontend origin.
- Google OAuth redirect configuration matches the deployed authentication flow.
- Stripe success and cancellation URLs point to the production frontend.
- All private credentials remain on the backend.

## Troubleshooting

| Problem                           | Possible Solution                                                                     |
| --------------------------------- | ------------------------------------------------------------------------------------- |
| Services are not loading          | Check whether the backend API is running and the API URL is configured correctly.     |
| Authentication is stuck           | Verify backend availability, trusted origins, and authentication configuration.       |
| Google login fails                | Verify Google OAuth credentials and authorized redirect configuration on the backend. |
| Images are not loading            | Check the allowed image hosts in `next.config.mjs`.                                   |
| Stripe payment verification fails | Check backend payment configuration and webhook delivery.                             |
| Port 3000 is already in use       | Run `npm run dev -- -p 3001`.                                                         |
| Production build fails            | Run `npm run lint` and `npm run build` to inspect errors.                             |

## Related Repository

The backend source code, API implementation, database configuration, and server-side environment setup are maintained separately.

**[GlamSlot Server Repository](https://github.com/gazishawon999/glamslot-server)**

## License

This project was developed as an academic assignment. All rights and usage are subject to the original project and assignment requirements.
