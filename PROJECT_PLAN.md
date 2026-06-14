# YouTube Timeline - Complete Build Plan

## Overview
A vibrant, reactive web app that visualizes your YouTube watching history as a vertical timeline with Gen Z aesthetics (glassmorphism, gradients, dark mode).

## Tech Stack
| Layer | Technology |
|-------|------------|
| Frontend | React 18 + Vite + Framer Motion |
| Backend | Spring Boot 3 (Java 17) |
| Database | PostgreSQL 15 |
| Auth | Google OAuth 2.0 |
| DevOps | Docker Compose |

## Project Structure

```
youtube-timeline/
├── backend/
│   ├── src/main/java/com/youtubetimeline/
│   │   ├── YoutubeTimelineApplication.java
│   │   ├── config/
│   │   │   ├── SecurityConfig.java
│   │   │   └── CorsConfig.java
│   │   ├── controller/
│   │   │   ├── AuthController.java
│   │   │   ├── TimelineController.java
│   │   │   └── ImportController.java
│   │   ├── service/
│   │   │   ├── UserService.java
│   │   │   └── TakeoutParserService.java
│   │   ├── model/
│   │   │   ├── User.java
│   │   │   ├── Creator.java
│   │   │   └── WatchEvent.java
│   │   └── repository/
│   │       ├── UserRepository.java
│   │       ├── CreatorRepository.java
│   │       └── WatchEventRepository.java
│   ├── src/main/resources/application.yml
│   └── pom.xml
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Timeline/
│   │   │   │   ├── TimelineContainer.jsx
│   │   │   │   ├── TimelineItem.jsx
│   │   │   │   └── TimelineConnector.jsx
│   │   │   ├── Creator/
│   │   │   │   ├── CreatorCard.jsx
│   │   │   │   └── CreatorDetail.jsx
│   │   │   ├── Effects/
│   │   │   │   ├── ParticlesBackground.jsx
│   │   │   │   ├── ClickSparkle.jsx
│   │   │   │   └── ParallaxLayer.jsx
│   │   │   └── UI/
│   │   │       ├── Navbar.jsx
│   │   │       ├── GlassCard.jsx
│   │   │       └── GradientButton.jsx
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── TimelinePage.jsx
│   │   │   └── CreatorDetailPage.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   └── useTimeline.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   ├── globals.css
│   │   │   └── animations.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── docker-compose.yml
├── .env.example
└── README.md
```

## Data Models

### User
```java
@Entity @Table(name = "users")
public class User {
    @Id @GeneratedValue Long id;
    String googleId;
    String email;
    String name;
    String avatarUrl;
    LocalDateTime createdAt;
    @OneToMany List<WatchEvent> watchEvents;
}
```

### Creator
```java
@Entity @Table(name = "creators")
public class Creator {
    @Id @GeneratedValue Long id;
    String channelId;
    String name;
    String description;
    String thumbnailUrl;
    String bannerUrl;
    Long subscriberCount;
    Long videoCount;
    @OneToMany List<WatchEvent> watchEvents;
}
```

### WatchEvent
```java
@Entity @Table(name = "watch_events")
public class WatchEvent {
    @Id @GeneratedValue Long id;
    @ManyToOne User user;
    @ManyToOne Creator creator;
    String videoId;
    String videoTitle;
    String videoThumbnail;
    LocalDateTime watchedAt;
}
```

## API Endpoints

### Authentication
- GET /api/auth/me - Get current authenticated user
- POST /api/auth/logout - Logout user

### Timeline
- GET /api/timeline - Get user timeline
- GET /api/timeline/creator/:id - Get creator details

### Import
- POST /api/import/takeout - Import Google Takeout file

## UI Design (Gen Z Aesthetic)

### Color Palette
```css
:root {
  --bg-dark: #0A0A0F;
  --bg-surface: #1A1A2E;
  --glass: rgba(255, 255, 255, 0.05);
  --glass-border: rgba(255, 255, 255, 0.1);
  --gradient-primary: linear-gradient(135deg, #8B5CF6, #EC4899);
  --gradient-secondary: linear-gradient(135deg, #06B6D4, #3B82F6);
  --neon-pink: #FF0080;
  --electric-cyan: #22D3EE;
  --text-primary: #F8FAFC;
  --text-secondary: #94A3B8;
}
```

### Key Visual Effects
1. Glassmorphism - Frosted glass cards with backdrop-filter
2. Gradient Text - background-clip: text
3. Particles Background - tsparticles
4. Click Sparkles - Confetti on click
5. Scroll Animations - Framer Motion
6. Parallax - Multi-layer movement
7. Spring Physics - Bouncy animations

### Page Layouts

**Landing Page:**
- Full screen gradient background
- Centered glassmorphism card
- Sign in with Google button
- Upload Takeout button
- Floating particles

**Timeline Page:**
- Vertical center line
- Alternating left/right creator cards
- Shows: avatar, name, first watched, video count
- Scroll animations
- Click navigates to detail

**Creator Detail Page:**
- Banner image
- Stats dashboard
- Video grid
- Watch frequency chart
- Back button

## Frontend Dependencies
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "framer-motion": "^10.16.5",
    "axios": "^1.6.2",
    "react-intersection-observer": "^9.5.3",
    "tsparticles": "^2.12.0",
    "@tsparticles/react": "^3.0.0",
    "recharts": "^2.10.1",
    "@react-oauth/google": "^0.12.1",
    "react-icons": "^4.12.0"
  }
}
```

## Backend Dependencies (pom.xml)
- spring-boot-starter-web
- spring-boot-starter-data-jpa
- spring-boot-starter-security
- spring-boot-starter-oauth2-client
- postgresql
- google-api-services-youtube
- lombok
- gson

## Watch History Sources

### 1. Google Takeout (Primary)
- Export from takeout.google.com
- Parse HTML/JSON watch history
- Extract: video title, channel, date

### 2. YouTube Data API
- Subscriptions
- Liked videos
- Playlists

### 3. Manual Import
- Paste channel URLs

## Implementation Steps

### Phase 1: Setup
1. Spring Boot project with pom.xml
2. React+Vite project with package.json
3. Docker Compose with PostgreSQL
4. Environment variables

### Phase 2: Database
1. JPA entities
2. Repositories
3. Test connection

### Phase 3: Auth
1. Google OAuth config
2. AuthController
3. Frontend auth flow

### Phase 4: Import
1. TakeoutParserService
2. ImportController
3. File upload UI

### Phase 5: Timeline API
1. TimelineController
2. Aggregation queries
3. Frontend API service

### Phase 6: Landing Page
1. Glassmorphism card
2. Gradient background
3. Particles

### Phase 7: Timeline UI
1. Timeline container
2. Timeline items
3. Animations
4. Click effects

### Phase 8: Creator Detail
1. Profile section
2. Stats charts
3. Video grid

### Phase 9: Polish
1. Loading states
2. Error handling
3. Responsive design

## Environment Variables
```
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
YOUTUBE_API_KEY=
POSTGRES_DB=youtube_timeline
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres123
```

## Running the App
```bash
# Docker
docker-compose up

# Manual
cd backend && ./mvnw spring-boot:run
cd frontend && npm install && npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:8080