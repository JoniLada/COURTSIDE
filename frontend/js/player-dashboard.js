const playerTeamContainer = document.getElementById('player-team-container');
const userName = document.getElementById('user-name');

const logoutButton = document.getElementById('logout-button');
const joinTeamForm = document.getElementById('join-team-form');
const joinTeamMessage = document.getElementById('join-team-message');
const availableTeamsContainer = document.getElementById('available-teams-container');

const playerGamesContainer = document.getElementById('player-games-container');


async function loadDashboard() {

    try {

        const response = await fetch('/api/me');

        if (!response.ok) {
            window.location.href = 'login.html';
            return;
        }

        const data = await response.json();

        if (data.user.role !== 'player') {
            window.location.href = 'login.html';
            return;
        }

        userName.textContent = data.user.name;

        const playerResponse = await fetch('/api/players');

        const players = await playerResponse.json();

        const currentPlayer = players.find(player =>
            player.userId === data.user.id
        );

        if (currentPlayer) {
            window.playerId = currentPlayer.id;
        }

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

joinTeamForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const joiningCode = document.getElementById('joining-code').value;

    try {

        const response = await fetch('/api/teams/join', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ joiningCode })
        });

        const data = await response.json();

        if (!response.ok) {
            joinTeamMessage.textContent = data.error;
            return;
        }

        joinTeamMessage.textContent = `You have successfully joined ${data.team}!`;

    } catch (error) {

        console.error('Could not join team:', error);
        joinTeamMessage.textContent = 'Something went wrong. Please try again.';

    }

});


async function loadMyTeam() {

    try {

        const response = await fetch('/api/my-team');
        const data = await response.json();

        if (!response.ok) {
            playerTeamContainer.innerHTML = `<p>${data.error}</p>`;
            return;
        }

        if (!data.team) {
            playerTeamContainer.innerHTML = `
                <div class="player-team-card">
                    <h3>No team yet</h3>
                    <p>Join a team using the joining code provided by your coach.</p>
                </div>
            `;
            return;
        }

        playerTeamContainer.innerHTML = `
            <div class="player-team-card">
                <h3>${data.team.name}</h3>
                <p>Playing Position: <strong>${data.player.position}</strong></p>

                <h4>Team Roster</h4>

                <div class="team-roster">
                    ${data.team.players.map(teamPlayer => `
                        <div class="team-roster-player">
                            <a href="player.html?id=${teamPlayer.id}">
                                ${teamPlayer.name}
                            </a>
                            <span>${teamPlayer.position}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

    } catch (error) {

        console.error('Could not load player team:', error);

        playerTeamContainer.innerHTML =
            '<p>Could not load your team information.</p>';

    }

}


loadDashboard();
loadMyTeam();
loadMyGames();
loadAvailableTeams();

function openPlayerProfile() {

    if (window.playerId) {
        window.location.href = `player.html?id=${window.playerId}`;
    }

}

function openPlayerStatistics() {

    if (window.playerId) {
        window.location.href = `player.html?id=${window.playerId}#statistics`;
    }

}

async function loadMyGames() {

    try {

        const response = await fetch('/api/my-games');
        const games = await response.json();

        if (!response.ok) {
            playerGamesContainer.innerHTML = `<p>${games.error}</p>`;
            return;
        }

        if (games.length === 0) {
            playerGamesContainer.innerHTML = `
                <p>No games available yet. Your coach will add games for your team.</p>
            `;
            return;
        }

        const upcomingGames = games.filter(game =>
            game.status !== 'completed'
        );

        const completedGames = games.filter(game =>
            game.status === 'completed'
        );

        playerGamesContainer.innerHTML = `

            <div class="player-games-group">

                <h3>UPCOMING GAMES</h3>

                <div class="player-game-list">

                    ${upcomingGames.length > 0 ? upcomingGames.map(game => `

                        <div class="player-game-card">

                        <span class="game-status">UPCOMING</span>

                        <h4>${game.homeTeam} vs ${game.awayTeam}</h4>

                        <p>DATE: ${game.date}</p>

                    </div>

                `).join('') : '<p>No upcoming games scheduled.</p>'}

            </div>

        </div>

        <div class="player-games-group">

            <h3>COMPLETED GAMES</h3>

            <div class="player-game-list">

                ${completedGames.length > 0 ? completedGames.map(game => `

                    <div class="player-game-card">

                        <span class="game-status completed">COMPLETED</span>

                        <h4>${game.homeTeam} vs ${game.awayTeam}</h4>

                        <div class="player-game-score">

                            <span>${game.homeScore}</span>
                            <span>–</span>
                            <span>${game.awayScore}</span>

                        </div>

                        <p>DATE: ${game.date}</p>

                        <button onclick="window.location.href='game-details.html?id=${game.id}'">
                            VIEW BOX SCORE
                        </button>

                    </div>

                `).join('') : '<p>No completed games yet.</p>'}

            </div>

        </div>

    `;

    } catch (error) {

        console.error('Could not load player games:', error);

        playerGamesContainer.innerHTML =
            '<p>Could not load your games.</p>';

    }

}


async function loadAvailableTeams() {

    try {

        const response = await fetch('/api/available-teams');
        const teams = await response.json();

        if (!response.ok) {
            availableTeamsContainer.innerHTML =
                `<p>${teams.error}</p>`;
            return;
        }

        if (teams.length === 0) {
            availableTeamsContainer.innerHTML =
                '<p>No teams have been created yet.</p>';
            return;
        }

        availableTeamsContainer.innerHTML = teams.map(team => `

            <div class="available-team-card">

                <h3>${team.name}</h3>

                <p>PLAYERS: ${team.playerCount}</p>

            </div>

        `).join('');

    } catch (error) {

        console.error('Could not load available teams:', error);

        availableTeamsContainer.innerHTML =
            '<p>Could not load available teams.</p>';

    }

}
