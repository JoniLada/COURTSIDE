
const urlParams = new URLSearchParams(window.location.search);

const gameId = urlParams.get('id');

const gameHeader = document.getElementById('game-header');
const boxScoreContainer = document.getElementById('box-score-container');

const recordStatsForm = document.getElementById('record-stats-form');
const statsPlayerSelect = document.getElementById('stats-player');
const statsMessage = document.getElementById('stats-message');

const recordStatsSection = document.getElementById('record-stats-section');
const backDashboardButton = document.getElementById('back-dashboard-button');

let recordedPlayerIds = [];

console.log('Selected game ID:', gameId);


async function loadTeamPlayers() {

    try {

        const response = await fetch('/api/teams/my-team');
        const data = await response.json();

        if (!response.ok) {
            statsMessage.textContent = data.error;
            return;
        }

        const currentGameResponse = await fetch(`/api/games/${gameId}`);
        const game = await currentGameResponse.json();

        if (!currentGameResponse.ok) {
            statsMessage.textContent = game.error;
            return;
        }

        const team = data.teams.find(team =>
            team.id === game.teamId
        );

        if (!team) {
            statsMessage.textContent = 'Team not found.';
            return;
        }

        const statsResponse = await fetch(
            `/api/player-game-stats/game/${gameId}`
        );

        const recordedStats = await statsResponse.json();

        if (!statsResponse.ok) {
            statsMessage.textContent = recordedStats.error;
            return;
        }

        recordedPlayerIds = recordedStats.map(stats => stats.playerId);

        team.players.forEach(player => {

        const option = document.createElement('option');

        option.value = player.id;

        if (recordedPlayerIds.includes(player.id)) {
            option.textContent = `${player.name} — RECORDED`;
            option.disabled = true;
        } else {
            option.textContent = `${player.name} — ${player.position}`;
        }

        statsPlayerSelect.appendChild(option);

    });

    } catch (error) {

        console.error('Could not load team players:', error);
        statsMessage.textContent = 'Could not load team players.';

    }

}

async function loadGameDetails() {

    try {

        const response = await fetch(`/api/games/${gameId}`);
        const game = await response.json();

        if (!response.ok) {
            gameHeader.innerHTML = `<p>${game.error}</p>`;
            return;
        }

        gameHeader.innerHTML = `
            <div class="game-details-header">

                <p class="game-date">${game.date}</p>

                <div class="game-matchup">
                    <div class="game-team">
                        <h2>${game.homeTeam}</h2>
                        <p>HOME</p>
                </div>

                <div class="game-score">
                    ${
                        game.status === 'completed'
                            ? `<h1>${game.homeScore} - ${game.awayScore}</h1>`
                            : '<h1>VS</h1>'
                    }
                    <p>${game.status === 'completed' ? 'FINAL' : 'UPCOMING'}</p>
                </div>

                <div class="game-team">
                    <h2>${game.awayTeam}</h2>
                    <p>AWAY</p>
                </div>
            </div>

        </div>
    `;

            await loadBoxScore(game);

    } catch (error) {

        console.error('Could not load game details:', error);
        gameHeader.innerHTML = '<p>Could not load game details.</p>';

    }

}


async function loadBoxScore(game) {

    if (game.status !== 'completed') {
        boxScoreContainer.innerHTML = `
            <p>The box score will become available once the game is completed.</p>
        `;
        return;
    }

    try {

        const response = await fetch(
            `/api/player-game-stats/game/${gameId}`
        );

        const stats = await response.json();

        if (!response.ok) {
            boxScoreContainer.innerHTML = `<p>${stats.error}</p>`;
            return;
        }

        if (stats.length === 0) {
            boxScoreContainer.innerHTML = `
                <p>No player statistics have been recorded for this game yet.</p>
            `;
            return;
        }

        boxScoreContainer.innerHTML = `
            <table class="box-score-table">

                <thead>
                    <tr>
                        <th>PLAYER</th>
                        <th>PTS</th>
                        <th>REB</th>
                        <th>AST</th>
                        <th>STL</th>
                        <th>BLK</th>
                        <th>TO</th>
                        <th>MIN</th>
                    </tr>
                </thead>

                <tbody>
                    ${stats.map(player => `
                        <tr>
                            <td>
                                <strong>${player.playerName}</strong>
                                <small>${player.position}</small>
                            </td>
                            <td>${player.points}</td>
                            <td>${player.rebounds}</td>
                            <td>${player.assists}</td>
                            <td>${player.steals}</td>
                            <td>${player.blocks}</td>
                            <td>${player.turnovers}</td>
                            <td>${player.minutesPlayed}</td>
                        </tr>
                    `).join('')}
                </tbody>

            </table>
        `;

    } catch (error) {

        console.error('Could not load box score:', error);

        boxScoreContainer.innerHTML = `
            <p>Could not load the box score.</p>
        `;

    }

}


recordStatsForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const playerId = Number(statsPlayerSelect.value);

    const stats = {
        playerId,
        gameId: Number(gameId),
        fieldGoalsMade: Number(document.getElementById('fgm').value),
        fieldGoalsAttempted: Number(document.getElementById('fga').value),
        threePointersMade: Number(document.getElementById('tpm').value),
        threePointersAttempted: Number(document.getElementById('tpa').value),
        freeThrowsMade: Number(document.getElementById('ftm').value),
        freeThrowsAttempted: Number(document.getElementById('fta').value),
        offensiveRebounds: Number(document.getElementById('oreb').value),
        defensiveRebounds: Number(document.getElementById('dreb').value),
        assists: Number(document.getElementById('assists').value),
        steals: Number(document.getElementById('steals').value),
        blocks: Number(document.getElementById('blocks').value),
        turnovers: Number(document.getElementById('turnovers').value),
        personalFouls: Number(document.getElementById('personal-fouls').value),
        minutesPlayed: Number(document.getElementById('minutes-played').value)
    };

    try {

        const response = await fetch('/api/player-game-stats', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(stats)
        });

        const data = await response.json();

        if (!response.ok) {
            statsMessage.textContent = data.error;
            return;
        }

        statsMessage.textContent = 'Player statistics recorded successfully!';

        recordedPlayerIds.push(playerId);

        const selectedOption = statsPlayerSelect.querySelector(
            `option[value="${playerId}"]`
        );

        if (selectedOption) {
            selectedOption.textContent = `${selectedOption.textContent.split(' — ')[0]} — RECORDED`;
            selectedOption.disabled = true;
        }

        recordStatsForm.reset();

        await loadBoxScore({
            status: 'completed'
        });

    } catch (error) {

        console.error('Could not save player statistics:', error);
        statsMessage.textContent = 'Something went wrong. Please try again.';

    }

});


async function initializeGamePage() {

    try {

        const response = await fetch('/api/me');

        if (!response.ok) {
            window.location.href = 'login.html';
            return;
        }

        const data = await response.json();

        if (data.user.role === 'player') {

            recordStatsSection.style.display = 'none';

            backDashboardButton.onclick = () => {
                window.location.href = 'player-dashboard.html';
            };

        } else if (data.user.role === 'coach') {

            backDashboardButton.onclick = () => {
                window.location.href = 'coach-dashboard.html';
            };

            await loadTeamPlayers();

        } else {

            window.location.href = 'login.html';
            return;

        }

        await loadGameDetails();

    } catch (error) {

        console.error('Could not initialize game page:', error);

        gameHeader.innerHTML = '<p>Could not load the game page.</p>';

    }

}

initializeGamePage();