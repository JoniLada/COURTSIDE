const urlParams = new URLSearchParams(window.location.search);

const playerId = urlParams.get('id');

fetch(`/api/players/${playerId}`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Player not found');
        }

        return response.json();
    })
    .then(player => {

        document.getElementById('player-name').textContent = player.name;

        document.getElementById('player-position').textContent = player.position;

        document.getElementById('player-team').textContent = player.team;

        document.getElementById('player-id').textContent = player.id;

    })
    .catch(error => {

        document.getElementById('player-name').textContent = 'Player not found';

        console.error(error);

    });
   fetch(`/api/player-game-stats/${playerId}`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Statistics not found');
        }

        return response.json();
    })
    .then(stats => {

    const totalGames = stats.length;

    const totalPoints = stats.reduce((sum, game) => {
    return sum + ((game.fieldGoalsMade - game.threePointersMade) * 2)
        + (game.threePointersMade * 3)
        + game.freeThrowsMade;
}, 0);

const totalRebounds = stats.reduce((sum, game) => {
    return sum + game.offensiveRebounds + game.defensiveRebounds;
}, 0);

    const totalAssists = stats.reduce((sum, game) => sum + game.assists, 0);

    const totalSteals = stats.reduce((sum, game) => sum + game.steals, 0);
    const totalBlocks = stats.reduce((sum, game) => sum + game.blocks, 0);
    const totalTurnovers = stats.reduce((sum, game) => sum + game.turnovers, 0);
    const totalMinutes = stats.reduce((sum, game) => sum + game.minutesPlayed, 0);

    const totalFGM = stats.reduce((sum, game) => sum + game.fieldGoalsMade, 0);
    const totalFGA = stats.reduce((sum, game) => sum + game.fieldGoalsAttempted, 0);

    const total3PM = stats.reduce((sum, game) => sum + game.threePointersMade, 0);
    const total3PA = stats.reduce((sum, game) => sum + game.threePointersAttempted, 0);

    const totalFTM = stats.reduce((sum, game) => sum + game.freeThrowsMade, 0);
    const totalFTA = stats.reduce((sum, game) => sum + game.freeThrowsAttempted, 0);

    const fgPercentage = totalFGA === 0 ? 0 : (totalFGM / totalFGA) * 100;
    const threePointPercentage = total3PA === 0 ? 0 : (total3PM / total3PA) * 100;
    const freeThrowPercentage = totalFTA === 0 ? 0 : (totalFTM / totalFTA) * 100;
    const ppg = totalPoints / totalGames;
    const rpg = totalRebounds / totalGames;
    const apg = totalAssists / totalGames;
    const spg = totalSteals / totalGames;
    const bpg = totalBlocks / totalGames;
    const tpg = totalTurnovers / totalGames;
    const mpg = totalMinutes / totalGames;

    document.getElementById('player-ppg').textContent = ppg.toFixed(1);
    document.getElementById('player-rpg').textContent = rpg.toFixed(1);
    document.getElementById('player-apg').textContent = apg.toFixed(1);
    document.getElementById('player-fg').textContent = fgPercentage.toFixed(1);
    document.getElementById('player-3p').textContent = threePointPercentage.toFixed(1);
    document.getElementById('player-ft').textContent = freeThrowPercentage.toFixed(1);
    document.getElementById('player-spg').textContent = spg.toFixed(1);
    document.getElementById('player-bpg').textContent = bpg.toFixed(1);
    document.getElementById('player-tpg').textContent = tpg.toFixed(1);
    document.getElementById('player-mpg').textContent = mpg.toFixed(1);
    
    const gameLabels = stats.map((game, index) => `Game ${index + 1}`);

    const pointsData = stats.map(game => {
        return (game.fieldGoalsMade - game.threePointersMade) * 2
            + game.threePointersMade * 3
            + game.freeThrowsMade;
    });
    const reboundsData = stats.map(game => {
    return game.offensiveRebounds + game.defensiveRebounds;
});

    const assistsData = stats.map(game => game.assists);
    
    const ctx = document.getElementById('points-chart');

    const gameList = document.getElementById('game-list');

    gameList.innerHTML = '';

new Chart(ctx, {
    type: 'line',

    data: {
        labels: gameLabels,

        datasets: [{
            label: 'Points',
            data: pointsData,
            borderColor: '#f28c28',
            backgroundColor: 'rgba(242, 140, 40, 0.15)',
            borderWidth: 3,
            pointRadius: 5,
            pointBackgroundColor: '#f28c28',
            tension: 0.3,
            fill: true
        }]
    },

    options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
            legend: {
                display: false
            }
        },

        scales: {
            x: {
                ticks: {
                    color: '#999999'
                },
                grid: {
                    color: '#333333'
                }
            },

            y: {
                beginAtZero: true,
                ticks: {
                    color: '#999999'
                },
                grid: {
                    color: '#333333'
                }
            }
        }
    }
});
    const reboundsAssistsCtx = document.getElementById('rebounds-assists-chart');

new Chart(reboundsAssistsCtx, {
    type: 'line',

    data: {
        labels: gameLabels,

        datasets: [
            {
                label: 'Rebounds',
                data: reboundsData,
                borderColor: '#f28c28',
                backgroundColor: 'rgba(242, 140, 40, 0.1)',
                borderWidth: 3,
                tension: 0.3
            },
            {
                label: 'Assists',
                data: assistsData,
                borderColor: '#ffffff',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderWidth: 3,
                tension: 0.3
            }
        ]
    },

    options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
            legend: {
                labels: {
                    color: '#ffffff'
                }
            }
        },

        scales: {
            x: {
                ticks: {
                    color: '#999999'
                },
                grid: {
                    color: '#333333'
                }
            },

            y: {
                beginAtZero: true,
                ticks: {
                    color: '#999999'
                },
                grid: {
                    color: '#333333'
                }
            }
        }
    }
});

stats.forEach(gameStats => {

    fetch(`/api/games/${gameStats.gameId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Game not found');
            }

            return response.json();
        })
        .then(game => {

            const gameCard = document.createElement('div');

            gameCard.classList.add('game-card');

            gameCard.innerHTML = `
                <h3>${game.homeTeam} vs ${game.awayTeam}</h3>
                <p>DATE: ${game.date}</p>
                <p>POINTS: ${(gameStats.fieldGoalsMade - gameStats.threePointersMade) * 2 + gameStats.threePointersMade * 3 + gameStats.freeThrowsMade}</p>
                <p>REBOUNDS: ${gameStats.offensiveRebounds + gameStats.defensiveRebounds}</p>
                <p>ASSISTS: ${gameStats.assists}</p>
            `;

            gameList.appendChild(gameCard);

        })
        .catch(error => {
            console.error(error.message);
        });
});

})
.catch(error => {
    console.log(error.message);
});
