const express = require('express');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const session = require('express-session');

const app = express();
const PORT = 3000;

const playersFile = path.join(__dirname, 'data', 'players.json');
const gamesFile = path.join(__dirname, 'data', 'games.json');
const playerGameStatsFile = path.join(__dirname, 'data', 'playerGameStats.json');
const usersFile = path.join(__dirname, 'data', 'users.json');
const teamsFile = path.join(__dirname, 'data', 'teams.json');

app.use(express.static('frontend'));
app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24
    }
}));

app.get('/api/status', (req, res) => {
    res.json({
        message: 'Welcome to COURTSIDE API!',
        status: 'online'
    });
});
 app.get('/api/players', (req, res) => {
    const players = JSON.parse(fs.readFileSync(playersFile, 'utf8'));
    res.json(players);
});

app.get('/api/players/:id', (req, res) => {

    if (!req.session.user) {
        return res.status(401).json({
            error: 'You must be logged in to view player profiles.'
        });
    }

    const players = JSON.parse(fs.readFileSync(playersFile, 'utf8'));

    const playerId = Number(req.params.id);

    const player = players.find(player => player.id === playerId);

    if (!player) {
        return res.status(404).json({
            error: 'Player not found'
        });
    }

    res.json(player);

});

app.get('/api/games', (req, res) => {

    if (!req.session.user) {
        return res.status(401).json({
            error: 'Please log in first.'
        });
    }

    if (req.session.user.role !== 'coach') {
        return res.status(403).json({
            error: 'Only coaches can access official games.'
        });
    }

    const games = JSON.parse(fs.readFileSync(gamesFile, 'utf8'));
    const teams = JSON.parse(fs.readFileSync(teamsFile, 'utf8'));

    const coachTeams = teams.filter(team =>
        team.coachId === req.session.user.id
    );

    const coachTeamIds = coachTeams.map(team => team.id);

    const coachGames = games.filter(game =>
        coachTeamIds.includes(game.teamId)
    );

    res.status(200).json(coachGames);

});

app.get('/api/my-games', (req, res) => {

    if (!req.session.user) {
        return res.status(401).json({
            error: 'Please log in first.'
        });
    }

    if (req.session.user.role !== 'player') {
        return res.status(403).json({
            error: 'Only players can access their games.'
        });
    }

    const players = JSON.parse(fs.readFileSync(playersFile, 'utf8'));
    const teams = JSON.parse(fs.readFileSync(teamsFile, 'utf8'));
    const games = JSON.parse(fs.readFileSync(gamesFile, 'utf8'));

    const player = players.find(player =>
        player.userId === req.session.user.id
    );

    if (!player) {
        return res.status(404).json({
            error: 'Player profile not found.'
        });
    }

    const team = teams.find(team =>
        team.players.includes(player.id)
    );

    if (!team) {
        return res.status(200).json([]);
    }

    const playerGames = games.filter(game =>
        game.teamId === team.id
    );

    res.status(200).json(playerGames);

});

app.get('/api/games/:id', (req, res) => {

    if (!req.session.user) {
        return res.status(401).json({
            error: 'Please log in first.'
        });
    }

    const games = JSON.parse(fs.readFileSync(gamesFile, 'utf8'));
    const teams = JSON.parse(fs.readFileSync(teamsFile, 'utf8'));

    const gameId = Number(req.params.id);

    const game = games.find(game => game.id === gameId);

    if (!game) {
        return res.status(404).json({
            error: 'Game not found.'
        });
    }

    const team = teams.find(team =>
        team.id === game.teamId
    );

    if (!team) {
        return res.status(404).json({
            error: 'Team not found.'
        });
    }

    if (req.session.user.role === 'coach') {

        if (team.coachId !== req.session.user.id) {
            return res.status(403).json({
                error: 'You do not have permission to access this game.'
            });
        }

    } else if (req.session.user.role === 'player') {

        const players = JSON.parse(fs.readFileSync(playersFile, 'utf8'));

        const player = players.find(player =>
            player.userId === req.session.user.id
        );

        if (!player || !team.players.includes(player.id)) {
            return res.status(403).json({
                error: 'You do not have permission to access this game.'
            });
        }

    } else {

        return res.status(403).json({
            error: 'Access denied.'
        });

    }

    res.status(200).json(game);

});



app.get('/api/player-game-stats/game/:gameId', (req, res) => {

    if (!req.session.user) {
        return res.status(401).json({
            error: 'Please log in first.'
        });
    }

    const gameId = Number(req.params.gameId);

    const games = JSON.parse(fs.readFileSync(gamesFile, 'utf8'));
    const teams = JSON.parse(fs.readFileSync(teamsFile, 'utf8'));
    const players = JSON.parse(fs.readFileSync(playersFile, 'utf8'));
    const playerGameStats = JSON.parse(fs.readFileSync(playerGameStatsFile, 'utf8'));

    const game = games.find(game => game.id === gameId);

    if (!game) {
        return res.status(404).json({
            error: 'Game not found.'
        });
    }

    const team = teams.find(team =>
        team.id === game.teamId
    );

    if (!team) {
        return res.status(404).json({
            error: 'Team not found.'
        });
    }

    if (req.session.user.role === 'coach') {

        if (team.coachId !== req.session.user.id) {
            return res.status(403).json({
                error: 'You do not have permission to access this game.'
            });
        }

    } else if (req.session.user.role === 'player') {

        const player = players.find(player =>
            player.userId === req.session.user.id
        );

        if (!player || !team.players.includes(player.id)) {
            return res.status(403).json({
                error: 'You do not have permission to access this game.'
            });
        }

    } else {

        return res.status(403).json({
            error: 'Access denied.'
        });

    }

    const gameStats = playerGameStats
        .filter(stats => stats.gameId === gameId)
        .map(stats => {

            const player = players.find(player =>
                player.id === stats.playerId
            );

            return {
                ...stats,
                playerName: player ? player.name : 'Unknown Player',
                position: player ? player.position : 'Unknown'
            };

        });

    res.status(200).json(gameStats);

});



app.get('/api/player-game-stats/:playerId', (req, res) => {

    const playerGameStats = JSON.parse(fs.readFileSync(playerGameStatsFile, 'utf8'));

    const playerId = Number(req.params.playerId);

    const playerStats = playerGameStats.filter(stats => stats.playerId === playerId);

    if (playerStats.length === 0) {
        return res.status(404).json({
            error: 'No statistics found for this player.'
        });
    }

    res.json(playerStats);
});


app.post('/api/player-game-stats', (req, res) => {

        if (!req.session.user) {
            return res.status(401).json({
                error: 'Please log in first.'
            });
        }

        if (req.session.user.role !== 'coach') {
            return res.status(403).json({
                error: 'Only coaches can record official player statistics.'
            });
        }

    const playerGameStats = JSON.parse(fs.readFileSync(playerGameStatsFile, 'utf8'));

    const {
        playerId,
        gameId,
        fieldGoalsMade,
        fieldGoalsAttempted,
        threePointersMade,
        threePointersAttempted,
        freeThrowsMade,
        freeThrowsAttempted,
        offensiveRebounds,
        defensiveRebounds,
        assists,
        steals,
        blocks,
        turnovers,
        personalFouls,
        minutesPlayed
    } = req.body;

    const requiredStats = [
        playerId,
        gameId,
        fieldGoalsMade,
        fieldGoalsAttempted,
        threePointersMade,
        threePointersAttempted,
        freeThrowsMade,
        freeThrowsAttempted,
        offensiveRebounds,
        defensiveRebounds,
        assists,
        steals,
        blocks,
        turnovers,
        personalFouls,
        minutesPlayed
    ];

if (requiredStats.some(value => value === undefined)) {
    return res.status(400).json({
        error: 'Please provide all player statistics.'
    });
}

// Numeric validation goes here
const numericStats = requiredStats.slice(2);

if (numericStats.some(value =>
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < 0
)) {
    return res.status(400).json({
        error: 'Statistics must be non-negative whole numbers.'
    });
}

if (
    fieldGoalsMade > fieldGoalsAttempted ||
    threePointersMade > threePointersAttempted ||
    freeThrowsMade > freeThrowsAttempted ||
    threePointersMade > fieldGoalsMade ||
    threePointersAttempted > fieldGoalsAttempted
) {
    return res.status(400).json({
        error: 'Invalid shooting statistics.'
    });
}

if (minutesPlayed > 48) {
    return res.status(400).json({
        error: 'Minutes played cannot exceed 48 for a standard game.'
    });
}

    const players = JSON.parse(fs.readFileSync(playersFile, 'utf8'));
    const games = JSON.parse(fs.readFileSync(gamesFile, 'utf8'));
    const teams = JSON.parse(fs.readFileSync(teamsFile, 'utf8'));

    const player = players.find(player =>
        player.id === Number(playerId)
    );

    const game = games.find(game =>
        game.id === Number(gameId)
    );

    if (!player || !game) {
        return res.status(404).json({
            error: 'Player or game not found.'
        });
    }

    const team = teams.find(team =>
        team.id === game.teamId &&
        team.coachId === req.session.user.id
    );

    if (!team) {
        return res.status(403).json({
            error: 'You do not have permission to record statistics for this game.'
        });
    }

    if (!team.players.includes(player.id)) {
        return res.status(400).json({
            error: 'This player does not belong to the selected team.'
        });
    }

    if (game.status !== 'completed') {
        return res.status(400).json({
            error: 'Player statistics can only be recorded for completed games.'
        });
    }

    const existingStats = playerGameStats.find(stats =>
        stats.playerId === Number(playerId) &&
        stats.gameId === Number(gameId)
    );

    if (existingStats) {
        return res.status(409).json({
            error: 'Statistics for this player in this game have already been recorded.'
        });
    }

    const newStats = {
        id: playerGameStats.length + 1,
        playerId: Number(playerId),
        gameId: Number(gameId),
        points: (fieldGoalsMade - threePointersMade) * 2
            + threePointersMade * 3
            + freeThrowsMade,
        fieldGoalsMade,
        fieldGoalsAttempted,
        threePointersMade,
        threePointersAttempted,
        freeThrowsMade,
        freeThrowsAttempted,
        offensiveRebounds,
        defensiveRebounds,
        rebounds: offensiveRebounds + defensiveRebounds,
        assists,
        steals,
        blocks,
        turnovers,
        personalFouls,
        minutesPlayed
    };

    playerGameStats.push(newStats);

    fs.writeFileSync(
        playerGameStatsFile,
        JSON.stringify(playerGameStats, null, 4)
    );

    res.status(201).json(newStats);
});



app.post('/api/games', (req, res) => {

    if (!req.session.user) {
        return res.status(401).json({
            error: 'Please log in first.'
        });
    }

    if (req.session.user.role !== 'coach') {
        return res.status(403).json({
            error: 'Only coaches can create official games.'
        });
    }

    const games = JSON.parse(fs.readFileSync(gamesFile, 'utf8'));

    const teams = JSON.parse(fs.readFileSync(teamsFile, 'utf8'));

    const { teamId } = req.body;

    const team = teams.find(team =>
        team.id === Number(teamId) &&
        team.coachId === req.session.user.id
    );

    if (!team) {
        return res.status(404).json({
            error: 'Team not found or you do not own this team.'
        });
    }

    const { homeTeam, awayTeam, date, homeScore, awayScore } = req.body;

    if (!awayTeam || !date) {
        return res.status(400).json({
            error: 'Please provide an opponent and game date.'
        });
    }

    const newGame = {
        id: games.length + 1,
        teamId: team.id,
        homeTeam: team.name,
        awayTeam,
        date,
        homeScore: 0,
        awayScore: 0,
        status: 'upcoming'
    };

    games.push(newGame);

    fs.writeFileSync(gamesFile, JSON.stringify(games, null, 4));

    res.status(201).json(newGame);

});

app.put('/api/games/:id', (req, res) => {

    if (!req.session.user) {
        return res.status(401).json({
            error: 'Please log in first.'
        });
    }

    if (req.session.user.role !== 'coach') {
        return res.status(403).json({
            error: 'Only coaches can update official games.'
        });
    }

    const games = JSON.parse(fs.readFileSync(gamesFile, 'utf8'));
    const teams = JSON.parse(fs.readFileSync(teamsFile, 'utf8'));

    const game = games.find(game =>
        game.id === Number(req.params.id)
    );

    if (!game) {
        return res.status(404).json({
            error: 'Game not found.'
        });
    }

    const team = teams.find(team =>
        team.id === game.teamId &&
        team.coachId === req.session.user.id
    );

    if (!team) {
        return res.status(403).json({
            error: 'You do not have permission to update this game.'
        });
    }

    const { homeScore, awayScore } = req.body;

    if (
        !Number.isInteger(homeScore) ||
        !Number.isInteger(awayScore) ||
        homeScore < 0 ||
        awayScore < 0
    ) {
        return res.status(400).json({
            error: 'Scores must be non-negative whole numbers.'
        });
    }

    game.homeScore = homeScore;
    game.awayScore = awayScore;
    game.status = 'completed';

    fs.writeFileSync(gamesFile, JSON.stringify(games, null, 4));

    res.status(200).json({
        message: 'Game result recorded successfully.',
        game
    });

});


app.post('/api/login', async (req, res) => {

    const users = JSON.parse(fs.readFileSync(usersFile, 'utf8'));

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            error: 'Please provide your email and password.'
        });
    }

    const user = users.find(
        user => user.email === email.toLowerCase()
    );

    if (!user) {
        return res.status(401).json({
            error: 'Invalid email or password.'
        });
    }

    const passwordMatch = await bcrypt.compare(
        password,
        user.password
    );

    if (!passwordMatch) {
        return res.status(401).json({
            error: 'Invalid email or password.'
        });
    }

    req.session.user = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
    };

    res.status(200).json({
        message: 'Login successful.',
        user: req.session.user
    });

});

app.get('/api/me', (req, res) => {

    if (!req.session.user) {
        return res.status(401).json({
            error: 'You are not logged in.'
        });
    }

    res.status(200).json({
        user: req.session.user
    });

});
app.post('/api/logout', (req, res) => {

    req.session.destroy(error => {

        if (error) {
            return res.status(500).json({
                error: 'Could not log out.'
            });
        }

        res.clearCookie('connect.sid');

        res.status(200).json({
            message: 'Logout successful.'
        });

    });

});

app.post('/api/register', async (req, res) => {

    const users = JSON.parse(fs.readFileSync(usersFile, 'utf8'));

    
const { name, email, password, role, position } = req.body;

if (!name || !email || !password || !role) {
    return res.status(400).json({
        error: 'Please provide all required information.'
    });
}

if (!['player', 'coach'].includes(role)) {
    return res.status(400).json({
        error: 'Role must be player or coach.'
    });
}

if (role === 'player' && !position) {
    return res.status(400).json({
        error: 'Please select a playing position.'
    });
}

if (password.length < 8) {
    return res.status(400).json({
        error: 'Password must contain at least 8 characters.'
    });
}


    const existingUser = users.find(user => user.email === email.toLowerCase());

    if (existingUser) {
        return res.status(409).json({
            error: 'Email is already registered.'
        });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
        id: users.length + 1,
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role
    };

    users.push(newUser);

    if (role === 'player') {

    const players = JSON.parse(fs.readFileSync(playersFile, 'utf8'));

    const newPlayer = {
        id: players.length + 1,
        userId: newUser.id,
        name: newUser.name,
        position,
        team: ''
    };

    players.push(newPlayer);

    fs.writeFileSync(playersFile, JSON.stringify(players, null, 4));

}

    fs.writeFileSync(usersFile, JSON.stringify(users, null, 4));

    res.status(201).json({
        message: 'User registered successfully.',
        user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role
        }
    });

});

app.post('/api/teams', (req, res) => {

    if (!req.session.user) {
    return res.status(401).json({
        error: 'Please log in first.'
    });
}

if (req.session.user.role !== 'coach') {
    return res.status(403).json({
        error: 'Only coaches can create teams.'
    });
}

    const teams = JSON.parse(fs.readFileSync(teamsFile, 'utf8'));
    const { name } = req.body;

    if (!name || !name.trim()) {
    return res.status(400).json({
        error: 'Please provide a team name.'
     });
}
    const existingTeam = teams.find(team =>
    team.name.toLowerCase() === name.trim().toLowerCase() &&
    team.coachId === req.session.user.id
);

    if (existingTeam) {
        return res.status(409).json({
            error: 'You already created a team with this name.'
        });
    
}

let joiningCode;

do {
    joiningCode = Math.random().toString(36).substring(2, 8).toUpperCase();
} while (teams.some(team => team.joiningCode === joiningCode));

    const newTeam = {
    id: teams.length + 1,
    name: name.trim(),
    coachId: req.session.user.id,
    joiningCode,
    players: []
};

    teams.push(newTeam);

    fs.writeFileSync(teamsFile, JSON.stringify(teams, null, 4));

        res.status(201).json({
        message: 'Team created successfully.',
        team: newTeam
    });

});


app.get('/api/teams/my-team', (req, res) => {

    if (!req.session.user) {
        return res.status(401).json({
            error: 'Please log in first.'
        });
    }

    if (req.session.user.role !== 'coach') {
        return res.status(403).json({
            error: 'Only coaches can access this team.'
        });
    }

    const teams = JSON.parse(fs.readFileSync(teamsFile, 'utf8'));
    const players = JSON.parse(fs.readFileSync(playersFile, 'utf8'));

    
    const coachTeams = teams.filter(team =>
        team.coachId === req.session.user.id
    );

    if (coachTeams.length === 0) {
        return res.status(404).json({
            error: 'You have not created a team yet.'
        });
    }

    const teamsWithRosters = coachTeams.map(team => {

    const roster = players.filter(player =>
        team.players.includes(player.id)
    );

        return {
            id: team.id,
            name: team.name,
            joiningCode: team.joiningCode,
            players: roster
        };

    });

    res.status(200).json({
        teams: teamsWithRosters
    });

});


app.get('/api/my-team', (req, res) => {

    if (!req.session.user) {
        return res.status(401).json({
            error: 'Please log in first.'
        });
    }

    if (req.session.user.role !== 'player') {
        return res.status(403).json({
            error: 'Only players can access this endpoint.'
        });
    }

    const players = JSON.parse(fs.readFileSync(playersFile, 'utf8'));
    const teams = JSON.parse(fs.readFileSync(teamsFile, 'utf8'));

    const player = players.find(player =>
        player.userId === req.session.user.id
    );

    if (!player) {
        return res.status(404).json({
            error: 'Player profile not found.'
        });
    }

    const team = teams.find(team =>
        team.players.includes(player.id)
    );

    const teamPlayers = team
    ? players
        .filter(teamPlayer => team.players.includes(teamPlayer.id))
        .map(teamPlayer => ({
            id: teamPlayer.id,
            name: teamPlayer.name,
            position: teamPlayer.position
        }))
    : [];

    res.status(200).json({
        player: {
            name: player.name,
            position: player.position
        },
        team: team ? {
            id: team.id,
            name: team.name,
            players: teamPlayers
        } : null
    });

});


app.get('/api/available-teams', (req, res) => {

    if (!req.session.user) {
        return res.status(401).json({
            error: 'Please log in first.'
        });
    }

    if (req.session.user.role !== 'player') {
        return res.status(403).json({
            error: 'Only players can browse available teams.'
        });
    }

    const teams = JSON.parse(fs.readFileSync(teamsFile, 'utf8'));

    const availableTeams = teams.map(team => ({
        id: team.id,
        name: team.name,
        playerCount: team.players.length
    }));

    res.status(200).json(availableTeams);

});


app.post('/api/teams/join', (req, res) => {

    if (!req.session.user) {
    return res.status(401).json({
        error: 'Please log in first.'
    });
}

if (req.session.user.role !== 'player') {
    return res.status(403).json({
        error: 'Only players can join teams.'
    });
}

    const teams = JSON.parse(fs.readFileSync(teamsFile, 'utf8'));
    const players = JSON.parse(fs.readFileSync(playersFile, 'utf8'));

    const { joiningCode } = req.body;


    if (!joiningCode || !joiningCode.trim()) {
    return res.status(400).json({
        error: 'Please enter a joining code.'
    });
}
    const team = teams.find(team =>
    team.joiningCode === joiningCode.trim().toUpperCase()
);

    if (!team) {
        return res.status(404).json({
            error: 'Team not found. Please check your joining code.'
        });
    }

    const player = players.find(player =>
    player.userId === req.session.user.id
);
    if (!player) {
        return res.status(404).json({
            error: 'Player profile not found.'
        });
    }
    if (player.team) {
        return res.status(409).json({
            error: 'You are already a member of a team.'
        });
    }

    team.players.push(player.id);

    player.team = team.name;

    fs.writeFileSync(teamsFile, JSON.stringify(teams, null, 4));
    fs.writeFileSync(playersFile, JSON.stringify(players, null, 4));

    res.status(200).json({
        message: 'You have successfully joined the team.',
        team: team.name
    });
    
});

app.post('/api/players', (req, res) => {
    const players = JSON.parse(fs.readFileSync(playersFile, 'utf8'));

    const { name, position, team } = req.body;

    if (!name || !position || !team) {
        return res.status(400).json({
            error: 'Please provide name, position and team.'
        });
    }

    const newPlayer = {
        id: players.length + 1,
        name,
        position,
        team
    };

    players.push(newPlayer);

    fs.writeFileSync(playersFile, JSON.stringify(players, null, 4));

    res.status(201).json(newPlayer);
});
// Start the server
app.listen(PORT, () => {
    console.log(`COURTSIDE server is running on http://localhost:${PORT}`);
});
