# 🎬 YouTube Timeline

A vibrant, reactive web app that visualizes your YouTube watching history as a fun vertical timeline.

## Features

- **Timeline View** — Vertical scrolling timeline with vibrant animations
- **Creator Details** — Informative pages for each content creator
- **Data Import** — Support for Google Takeout HTML/JSON files
- **Gen Z UI** — Glassmorphism, gradients, dark mode, micro-interactions

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + Vite + Framer Motion |
| Backend | .NET 9 (C#) |
| Database | SQLite |
| Container | Docker Compose |

## Getting Started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) & Docker Compose
- OR [.NET 9 SDK](https://dotnet.microsoft.com/download) + [Node.js 18+](https://nodejs.org/)

### Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/youtube-timeline.git
   cd youtube-timeline
   ```

2. Copy the example environment file and fill in your values:
   ```bash
   cp .env.example backend/.env
   cp .env.example frontend/.env
   ```

3. Run with Docker Compose:
   ```bash
   docker-compose up
   ```

   Or run individually:

   **Backend:**
   ```bash
   cd backend
   dotnet run
   ```

   **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

### Access

- Frontend: http://localhost:5173
- Backend API: http://localhost:8080

## Project Structure

```
youtube-timeline/
├── backend/              # .NET 9 Web API
│   ├── Controllers/      # API endpoints
│   ├── Data/             # EF Core DbContext
│   ├── DTOs/             # Response/request models
│   ├── Models/           # Entity models
│   └── Services/         # Business logic
├── frontend/             # React + Vite app
│   └── src/
│       ├── components/   # Reusable UI components
│       ├── hooks/        # Custom React hooks
│       ├── pages/        # Route pages
│       └── services/     # API client
├── docker-compose.yml
├── .env.example
└── README.md
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `GOOGLE_CLIENT_ID` | Google OAuth client ID (optional — leave blank for demo mode) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret (optional) |
| `YOUTUBE_API_KEY` | YouTube Data API key (optional) |
| `DEMO_MODE` | Set to `true` to skip Google OAuth |

## License

MIT
