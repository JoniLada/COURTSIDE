const userName = document.getElementById('user-name');
const logoutButton = document.getElementById('logout-button');

const createTeamForm = document.getElementById('create-team-form');
const teamNameInput = document.getElementById('team-name');
const createTeamMessage = document.getElementById('create-team-message');
const teamsContainer = document.getElementById('teams-container');

const createGameForm = document.getElementById('create-game-form');
const gameTeamSelect = document.getElementById('game-team');
const awayTeamInput = document.getElementById('away-team');
const gameDateInput = document.getElementById('game-date');
const createGameMessage = document.getElementById('create-game-message');

const showCreateTeamButton = document.getElementById('show-create-team');
const createTeamFormContainer = document.getElementById('create-team-form-container');

const rosterContainer = document.getElementById('roster-container');
const gamesContainer = document.getElementById('games-container');

const performanceContainer = document.getElementById('performance-container');

async function loadDashboard() {

    try {

        const response = await fetch('/api/me');

        if (!response.ok) {
            window.location.href = 'login.html';
            return;
        }

        const data = await response.json();

        if (data.user.role !== 'coach') {
            window.location.href = 'login.html';
            return;
        }

        userName.textContent = data.user.name;

    } catch (error) {
        console.error('Could not load dashboard:', error);
    }

}

logoutButton.addEventListener('click', async () => {

    const response = await fetch('/api/logout', {
        method: 'POST'
    });

    if (response.ok) {
        window.location.href = 'login.html';
    }

});

showCreateTeamButton.addEventListener('click', () => {

    const isHidden = createTeamFormContainer.style.display === 'none';

    createTeamFormContainer.style.display = isHidden ? 'block' : 'none';

    showCreateTeamButton.textContent = isHidden
        ? 'CANCEL'
        : (showCreateTeamButton.dataset.defaultText || '+ CREATE NEW TEAM');

});


createTeamForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const name = teamNameInput.value;

    try {

        const response = await fetch('/api/teams', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name })
        });

        const data = await response.json();

        if (!response.ok) {
            createTeamMessage.textContent = data.error;
            return;
        }

        createTeamMessage.textContent =
            `Team created successfully! Your joining code is: ${data.team.joiningCode}`;

        teamNameInput.value = '';

        await loadTeams();

    } catch (error) {

        console.error('Could not create team:', error);
        createTeamMessage.textContent =
            'Something went wrong. Please try again.';

    }
});


createGameForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const teamId = gameTeamSelect.value;
    const awayTeam = awayTeamInput.value;
    const date = gameDateInput.value;

    try {

        const response = await fetch('/api/games', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                teamId,
                awayTeam,
                date
            })
        });

        const data = await response.json();

        if (!response.ok) {
            createGameMessage.textContent = data.error;
            return;
        }

        createGameMessage.textContent =
            `${data.homeTeam} vs ${data.awayTeam} scheduled successfully!`;

        createGameForm.reset();

    } catch (error) {

        console.error('Could not create game:', error);

        createGameMessage.textContent =
            'Something went wrong. Please try again.';

    }

});



async function loadTeams() {

    try {

        const response = await fetch('/api/teams/my-team');

        const data = await response.json();

        if (!response.ok) {

            if (response.status === 404) {

                teamsContainer.innerHTML = `
                    <div class="team-empty-state">

                        <div class="empty-state-icon">
                            🏆
                        </div>

                        <h3>YOUR COURTSIDE STARTS HERE.</h3>

                        <p>
                            You haven't created a team yet.
                            Build your squad, invite your players and start
                            managing your basketball journey.
                        </p>

                        <span class="empty-state-tagline">
                            Your team. Your roster. Your game.
                        </span>

                    </div>
                `;

                showCreateTeamButton.textContent = 'CREATE YOUR FIRST TEAM';
                showCreateTeamButton.dataset.defaultText = 'CREATE YOUR FIRST TEAM';

                return;
            }

            teamsContainer.innerHTML = `<p>${data.error}</p>`;
            return;
        }

        createTeamFormContainer.style.display = 'none';

        showCreateTeamButton.dataset.defaultText = '+ CREATE NEW TEAM';
        showCreateTeamButton.textContent = '+ CREATE NEW TEAM';

        teamsContainer.innerHTML = '';

        gameTeamSelect.innerHTML = '<option value="">Select your team</option>';

        data.teams.forEach(team => {
            const option = document.createElement('option');

            option.value = team.id;
            option.textContent = team.name;

            gameTeamSelect.appendChild(option);
        });

        data.teams.forEach(team => {

            const teamCard = document.createElement('div');

            teamCard.classList.add('team-roster-card');

            teamCard.innerHTML = `
                <h3>${team.name}</h3>
                <p>Joining Code: <strong>${team.joiningCode}</strong></p>
            `;

            teamsContainer.appendChild(teamCard);

        });

    } catch (error) {

        console.error('Could not load teams:', error);
        teamsContainer.innerHTML = '<p>Could not load your teams.</p>';

    }

}

async function loadRosters() {

    try {

        const response = await fetch('/api/teams/my-team');
        const data = await response.json();

        if (!response.ok) {
            rosterContainer.innerHTML = `<p>${data.error}</p>`;
            return;
        }

        rosterContainer.innerHTML = '';

        data.teams.forEach(team => {

            const rosterCard = document.createElement('div');
            rosterCard.classList.add('team-roster-card');

            rosterCard.innerHTML = `
                <h3>${team.name}</h3>
                <h4>PLAYERS (${team.players.length})</h4>
            `;

            if (team.players.length === 0) {

                rosterCard.innerHTML += `
                    <p>No players have joined this team yet.</p>
                `;

            } else {

                team.players.forEach(player => {

                    rosterCard.innerHTML += `
                        <div class="roster-player">
                            <span>${player.name}</span>
                            <span>${player.position}</span>
                        </div>
                    `;

                });

            }

            rosterContainer.appendChild(rosterCard);

        });

    } catch (error) {

        console.error('Could not load rosters:', error);
        rosterContainer.innerHTML = '<p>Could not load your rosters.</p>';

    }

}

async function loadPerformanceTeams() {

    try {

        const response = await fetch('/api/teams/my-team');
        const data = await response.json();

        if (!response.ok) {
            performanceContainer.innerHTML = `<p>${data.error}</p>`;
            return;
        }

        performanceContainer.innerHTML = `
            <label for="performance-team-select">SELECT A TEAM</label>

            <select id="performance-team-select">
                <option value="">Choose a team</option>
                ${data.teams.map(team => `
                    <option value="${team.id}">${team.name}</option>
                `).join('')}
            </select>

            <div id="performance-roster-container">
                <p>Select a team to view its players.</p>
            </div>
        `;

        const performanceTeamSelect = document.getElementById('performance-team-select');
        const performanceRosterContainer = document.getElementById('performance-roster-container');

        performanceTeamSelect.addEventListener('change', () => {

            const selectedTeam = data.teams.find(team =>
                team.id === Number(performanceTeamSelect.value)
            );

            if (!selectedTeam) {
                performanceRosterContainer.innerHTML =
                    '<p>Select a team to view its players.</p>';
                return;
            }

            if (selectedTeam.players.length === 0) {
                performanceRosterContainer.innerHTML =
                    '<p>This team has no registered players yet.</p>';
                return;
            }

            performanceRosterContainer.innerHTML = `
                <h3>${selectedTeam.name} — PLAYER ROSTER</h3>

                <div class="performance-player-list">

                    ${selectedTeam.players.map(player => `
                        <div class="performance-player-card">
                            <h4>${player.name}</h4>
                            <p>${player.position}</p>
                            <button class="view-player-stats" data-player-id="${player.id}">
                                VIEW STATISTICS
                            </button>
                        </div>
                    `).join('')}

                </div>
            `;

            const playerButtons = performanceRosterContainer.querySelectorAll('.view-player-stats');

            playerButtons.forEach(button => {

                button.addEventListener('click', () => {

                    const playerId = button.dataset.playerId;

                    window.location.href = `player.html?id=${playerId}`;

                });

            });

        });

    } catch (error) {

        console.error('Could not load performance teams:', error);

        performanceContainer.innerHTML =
            '<p>Could not load your teams.</p>';

    }

}

async function loadGames() {

    try {

        const response = await fetch('/api/games');
        const games = await response.json();

        if (!response.ok) {
            gamesContainer.innerHTML = `<p>${games.error}</p>`;
            return;
        }

        if (games.length === 0) {
            gamesContainer.innerHTML = '<p>No games scheduled yet.</p>';
            return;
        }

        const upcomingGames = games.filter(game =>
            game.status !== 'completed'
        );

        const completedGames = games.filter(game =>
            game.status === 'completed'
        );

        gamesContainer.innerHTML = '';

        gamesContainer.innerHTML += '<h3>UPCOMING GAMES</h3>';

        if (upcomingGames.length === 0) {
        gamesContainer.innerHTML += '<p>No upcoming games.</p>';
        }

        upcomingGames.forEach(game => {

            const gameCard = document.createElement('div');
            gameCard.classList.add('team-roster-card');

            gameCard.innerHTML = `
                <h3>${game.homeTeam} vs ${game.awayTeam}</h3>
                <p>Date: ${game.date}</p>
                <p>Status: UPCOMING</p>
                <p class="game-card-link">VIEW GAME DETAILS →</p>

                <button class="record-result-button" data-game-id="${game.id}">
                    RECORD RESULT
                </button>
            `;

            gameCard.addEventListener('click', () => {
                window.location.href = `game-details.html?id=${game.id}`;
            });
            gamesContainer.appendChild(gameCard);

        });


    gamesContainer.innerHTML += '<h3>COMPLETED GAMES</h3>';

    if (completedGames.length === 0) {
        gamesContainer.innerHTML += '<p>No completed games yet.</p>';
    }

    completedGames.forEach(game => {

        const gameCard = document.createElement('div');
        gameCard.classList.add('team-roster-card');

        gameCard.innerHTML = `
            <h3>${game.homeTeam} vs ${game.awayTeam}</h3>
            <p>Date: ${game.date}</p>
            <h4>FINAL SCORE</h4>
            <p>${game.homeScore} - ${game.awayScore}</p>
            <p class="game-card-link">VIEW BOX SCORE →</p>
        `;

        gameCard.addEventListener('click', () => {
            window.location.href = `game-details.html?id=${game.id}`;
        });
        gamesContainer.appendChild(gameCard);

    });

document.querySelectorAll('.record-result-button').forEach(button => {

    button.addEventListener('click', (event) => {

        event.stopPropagation();

        const gameId = button.dataset.gameId;

        const homeScore = prompt('Enter the home team final score:');
        const awayScore = prompt('Enter the away team final score:');

        if (homeScore === null || awayScore === null) {
            return;
        }

        updateGameResult(gameId, homeScore, awayScore);

    });

});

 } catch (error) {

        console.error('Could not load games:', error);
        gamesContainer.innerHTML = '<p>Could not load your games.</p>';

    }

}

async function updateGameResult(gameId, homeScore, awayScore) {

    homeScore = Number(homeScore);
    awayScore = Number(awayScore);

    if (
        !Number.isInteger(homeScore) ||
        !Number.isInteger(awayScore) ||
        homeScore < 0 ||
        awayScore < 0
    ) {
        alert('Please enter valid non-negative whole-number scores.');
        return;
    }

    try {

        const response = await fetch(`/api/games/${gameId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                homeScore,
                awayScore
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error);
            return;
        }

        alert('Game result recorded successfully!');

        await loadGames();

    } catch (error) {

        console.error('Could not update game result:', error);
        alert('Something went wrong. Please try again.');

    }

}

loadDashboard();
loadTeams();
loadRosters();
loadGames();
loadPerformanceTeams();