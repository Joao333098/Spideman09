# Overview

MIRAGEM STOCK is a themed inventory management web application inspired by Spider-Man aesthetics. It allows users to add, edit, and delete stock items with custom icons (via URL or file upload), names, and prices. The application features a dark, neon-themed UI with spider web motifs, comic book style fonts, and dynamic animations. Items are stored using Replit's built-in key-value database, and the system includes a configurable daily reset time feature.

# Recent Changes (November 2025)

- **Enhanced Typography**: Upgraded to premium comic book fonts (Black Ops One, Russo One, Permanent Marker, Bungee Shade) for authentic superhero aesthetics
- **Improved Visual Effects**: Added enhanced gradients, backdrop filters, and inset shadows for depth; improved hover animations and card effects
- **Dual Upload System**: Implemented toggle between URL input and file upload with live image preview
- **Background Animations**: Added pulsing background effects and radial gradients for dynamic visual appeal

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Problem**: Need for an engaging, thematic UI that manages stock items with visual appeal.

**Solution**: Single-page application (SPA) using vanilla JavaScript with dynamic DOM manipulation. The UI is built with semantic HTML5 and styled using custom CSS with Spider-Man-inspired design elements (red/blue neon colors, web overlays, gradient backgrounds).

**Key Design Decisions**:
- **No Framework**: Uses vanilla JavaScript for simplicity and minimal dependencies
- **Modal-Based Forms**: Item creation and editing happen in a modal overlay to maintain context
- **Responsive Layout**: CSS flexbox/grid for mobile-friendly design
- **Theme Integration**: Heavy use of CSS animations, gradients, and transparency effects to create an immersive comic book atmosphere

**Pros**: Lightweight, no build process, easy to understand and modify
**Cons**: Manual DOM manipulation can become complex as features grow

## Backend Architecture

**Problem**: Need a simple server to handle file uploads and serve static content.

**Solution**: Express.js server with minimal middleware configuration.

**Key Components**:
- **Static File Serving**: Express serves HTML, CSS, and JS from the `public/` directory
- **File Upload Handling**: Multer middleware processes image uploads with validation
- **RESTful Endpoints**: JSON-based API for CRUD operations on stock items

**Routing Strategy**:
- Static routes for frontend assets
- API routes for data operations (items management, reset time)
- File upload endpoint with size limits (5MB) and type restrictions (images only)

**Pros**: Simple, well-understood stack; Express is mature and widely supported
**Cons**: Synchronous file operations; no connection pooling or advanced error handling

## Data Storage

**Problem**: Need persistent storage for stock items and configuration in a Replit environment.

**Solution**: Replit Database (key-value store) accessed via HTTP API.

**Data Model**:
- Items stored as JSON strings under keys (e.g., `item_123456`)
- Reset time stored under a single key (`resetTime`)
- Each item contains: id, name, icon (URL or uploaded path), price

**Storage Decisions**:
- **Fetch-Based Access**: Uses native `fetch()` API to interact with Replit DB via HTTP
- **Manual Serialization**: JSON.stringify/parse for object storage
- **No Schema Validation**: Application-level validation only

**Alternatives Considered**: Traditional SQL database would provide better querying, but Replit DB is zero-configuration and sufficient for simple key-value needs.

**Pros**: No setup required, automatically available in Replit environment
**Cons**: Limited querying capabilities, manual key management, no transactions

## File Upload System

**Problem**: Users need to add custom item icons via file upload or URL.

**Solution**: Multer-based file upload with local disk storage.

**Implementation**:
- Files stored in `public/uploads/` directory
- Unique filenames generated using timestamp + random number
- Client-side preview before upload
- Dual-mode support: URL input or file upload

**Security Measures**:
- File type validation (images only: jpeg, jpg, png, gif, webp, svg)
- File size limit (5MB maximum)
- MIME type and extension checking

**Pros**: Simple file management, publicly accessible URLs
**Cons**: Files stored on ephemeral disk (will be lost on Replit restarts unless using persistent storage)

## Authentication & Authorization

**Current State**: No authentication or authorization implemented.

**Design Note**: The application currently operates as a single-user system with no access controls. All API endpoints are publicly accessible.

# External Dependencies

## NPM Packages

- **express (v5.1.0)**: Web server framework for routing and middleware
- **multer (v2.0.2)**: Multipart form data handling for file uploads
- **@types/node (v22.13.11)**: TypeScript type definitions for Node.js APIs

## External Services

- **Replit Database**: Built-in key-value store accessed via `REPLIT_DB_URL` environment variable
  - HTTP-based API using fetch()
  - GET requests to retrieve values
  - POST requests to set values

## Third-Party Assets

- **Google Fonts**: Comic book style fonts loaded from Google CDN for authentic superhero theme
  - **Black Ops One**: Main title font for dramatic impact
  - **Russo One**: Buttons, headings, and price displays
  - **Permanent Marker**: Item names for handwritten comic feel
  - **Bebas Neue**: Body text and form labels
  - **Bungee Shade**, **Creepster**, **Bangers**, **Righteous**: Additional stylistic fonts
  
- **Imgur**: External image hosting for UI icons
  - Spider icons: `https://i.imgur.com/9xQfZhN.png`
  - Web icons: `https://i.imgur.com/kF8p0zX.png`
  - Background image: `https://i.imgur.com/Xqb3kZm.jpg`

## Browser APIs

- **DOM API**: Dynamic content rendering and event handling
- **Fetch API**: HTTP requests to backend and Replit DB
- **FileReader API**: Client-side image preview before upload
- **FormData API**: File upload handling