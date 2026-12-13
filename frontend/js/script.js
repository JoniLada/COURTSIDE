const playerForm = document.getElementById('player-form');

playerForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = document.getElementById('player-name').value;
    const position = document.getElementById('player-position').value;
    const team = document.getElementById('player-team').value;

    fetch('/api/players', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
    },
        body: JSON.stringify({
            name: name,
            position: position,
            team: team
    })
});
    console.log(name, position, team);
});
function loadPlayers() {

    fetch('/api/players')
        .then(response => response.json())
        .then(players => {

            const playersList = document.getElementById('players-list');
                playersList.innerHTML = '';
            
            players.forEach(player => {

                const playerCard = document.createElement('a');

                playerCard.href = `player.html?id=${player.id}`;
                playerCard.textContent = player.name + ' | ' + player.position + ' | ' + player.team;

                playersList.appendChild(playerCard);

            });

        });

}

loadPlayers();