# COURTSIDE 🏀

## Overview

COURTSIDE is a basketball team and performance management web application designed to help coaches and players manage teams, games, and individual performance statistics.

The platform provides separate functionality for coaches and players through role-based accounts.

## Features

### Player Features
- Register and log in as a player.
- Create and manage a player profile.
- Find and join basketball teams using joining codes.
- View team members and player profiles.
- View scheduled and completed games.
- Track individual performance statistics through charts.

### Coach Features
- Register and log in as a coach.
- Create and manage basketball teams.
- Manage team rosters.
- Schedule and manage games.
- Record game results and individual player statistics.
- Review team and player performance.

## Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript
- Chart.js

**Backend**
- Node.js
- Express.js
- JSON file-based data storage
- bcryptjs for password hashing
- express-session for session management

## Project Structure

```text
COURTSIDE/
├── backend/
│   ├── data/
│   │   ├── users.json
│   │   ├── players.json
│   │   ├── teams.json
│   │   ├── games.json
│   │   └── playerGameStats.json
│   └── server.js
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── coach-dashboard.js
│   │   ├── game-details.js
│   │   ├── login.js
│   │   ├── player-dashboard.js
│   │   ├── player.js
│   │   ├── register.js
│   │   └── script.js
│   ├── coach-dashboard.html
│   ├── game-details.html
│   ├── index.html
│   ├── login.html
│   ├── player-dashboard.html
│   ├── player.html
│   └── register.html
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### Requirements
- Node.js
- npm
- A modern web browser
- Node.js with support for `--env-file` (Node.js 20.6 or later)

### 1. Clone the repository

```bash
git clone https://github.com/JoniLada/COURTSIDE.git
```

### 2. Navigate to the project directory

```bash
cd COURTSIDE
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure the environment

Generate a private session secret by running:

```bash
node -e "require('fs').writeFileSync('.env', 'SESSION_SECRET=' + require('crypto').randomBytes(32).toString('hex') + '\n')"
```

This creates a local `.env` file containing a randomly generated session secret.

### 5. Start the application

```bash
node --env-file=.env backend/server.js
```

### 6. Open the application

Visit the following address in your browser:

```text
http://localhost:3000
```

## Data Storage

COURTSIDE uses JSON files for data persistence. User accounts, player profiles, teams, games, and player statistics are stored in the `backend/data/` directory.

Passwords are hashed using bcryptjs.

## Notes

This project was developed as part of the IU International University of Applied Sciences Project Java and Web Development module.

The repository includes demonstration data for testing the application's functionality.