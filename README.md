# CONNEXIONS - Custom Word Grouping Game

A customizable word-grouping game inspired by the New York Times Connections game. Create your own categories with custom words and play against others in this interactive puzzle game.

**Made by .404ron on Discord**

## Features

- 🎮 **Create Custom Games** - Build your own puzzles with unlimited categories and words per category
- 🎨 **Color-Coded Categories** - Each category has its own color to match difficulty levels
- 🎯 **Interactive Gameplay** - Click to select words and submit guesses to match categories
- 💾 **Persistent Storage** - Games are saved in PostgreSQL database
- ⚡ **Real-time Updates** - Smooth animations and instant feedback

## Running Locally

### Prerequisites

Make sure you have the following installed on your computer:
- **Node.js** (v18 or higher) - Download from https://nodejs.org/
- **Git** - Download from https://git-scm.com/
- **PostgreSQL** (v12 or higher) - Download from https://www.postgresql.org/ (or use a local database service)

### Step 1: Clone or Download the Project

```bash
# If you have the code as a zip file, extract it to a folder
# Or clone it from git:
git clone <your-repo-url>
cd connexions
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Set Up Environment Variables

Create a `.env.local` file in the root directory with your PostgreSQL connection string:

```
DATABASE_URL=postgresql://username:password@localhost:5432/connexions
```

**To get your PostgreSQL connection string:**
1. If you have PostgreSQL installed locally, create a database:
   ```bash
   createdb connexions
   ```
2. Then use:
   ```
   DATABASE_URL=postgresql://postgres:password@localhost:5432/connexions
   ```

Replace `password` with your actual PostgreSQL password.

### Step 4: Set Up the Database

Run the database migration to create tables:

```bash
npm run db:push
```

This will create the necessary `games` table in your PostgreSQL database.

### Step 5: Start the Development Server

```bash
npm run dev
```

The app will be available at **http://localhost:5000**

Open this URL in your web browser and start creating games!

## Project Structure

```
.
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/         # Page components (home, build, play)
│   │   ├── components/    # Reusable UI components
│   │   ├── hooks/         # Custom React hooks
│   │   └── App.tsx        # Main app component
│   └── index.html         # HTML entry point
├── server/                 # Express backend
│   ├── index.ts           # Server entry point
│   ├── db.ts              # Database connection
│   ├── storage.ts         # Database operations
│   └── routes.ts          # API endpoints
├── shared/                 # Shared code
│   ├── schema.ts          # Database schema & types
│   └── routes.ts          # API contract definitions
├── package.json           # Dependencies
└── README.md              # This file
```

## Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Push database schema changes
npm run db:push

# Type checking
npm run type-check
```

## API Endpoints

- `GET /api/games` - Get all games
- `GET /api/games/:id` - Get a specific game
- `POST /api/games` - Create a new game

## Building Your Own Game

1. Go to the **Build Game** page
2. Enter a game title
3. Add categories with:
   - Category title
   - Color (representing difficulty)
   - List of words (at least 2 words per category)
4. You can add as many categories and words as you want
5. Click **Create Game** to save

## Playing a Game

1. Select a game from the **Community Games** list
2. Click on words to select/deselect them
3. Submit your guess when you think you have a matching set
4. Correct groups appear at the top in colored bars
5. Keep guessing until all categories are solved!

## Troubleshooting

### "DATABASE_URL must be set" error
- Create a `.env.local` file with your PostgreSQL connection string
- Make sure PostgreSQL is running on your computer

### "Connection refused" error
- Check that PostgreSQL is running
- Verify your DATABASE_URL is correct
- Try connecting with: `psql postgresql://username:password@localhost:5432/connexions`

### Port 5000 already in use
- The app defaults to port 5000. You can change it in `server/index.ts` or kill the process using that port

### Games not appearing
- Make sure `npm run db:push` completed successfully
- Check that the database table was created: `psql <your-db-url> -c "\dt"`

## Development Notes

- The frontend is built with React + Vite for fast development
- The backend uses Express.js and Drizzle ORM for database operations
- TailwindCSS is used for styling
- Framer Motion provides smooth animations
- The app supports dark mode automatically

## License

Created by .404ron on Discord

Enjoy building and playing!
