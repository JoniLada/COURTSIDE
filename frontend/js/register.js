let selectedRole = '';

const playerOption = document.getElementById('player-option');
const coachOption = document.getElementById('coach-option');

const playerFields = document.getElementById('player-fields');

playerOption.addEventListener('click', () => {
    selectedRole = 'player';

    playerOption.classList.add('selected');
    coachOption.classList.remove('selected');

    playerFields.style.display = 'block';
});

coachOption.addEventListener('click', () => {
    selectedRole = 'coach';

    coachOption.classList.add('selected');
    playerOption.classList.remove('selected');

    playerFields.style.display = 'none';
});
const registerForm = document.getElementById('register-form');
const registerMessage = document.getElementById('register-message');
registerForm.addEventListener('submit', async (event) => {

    event.preventDefault();

const name = document.getElementById('name').value;
const email = document.getElementById('email').value;
const password = document.getElementById('password').value;
const position = document.getElementById('position').value;

    if (!selectedRole) {
        registerMessage.textContent = 'Please select whether you are a player or coach.';
        return;
    }
    if (selectedRole === 'player' && !position) {
        registerMessage.textContent = 'Please select your playing position.';
        return;
    }

try {

    const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            name,
            email,
            password,
            role: selectedRole,
            position: selectedRole === 'player' ? position : ''
        })
    });

    const data = await response.json();

    if (!response.ok) {
    registerMessage.textContent = data.error;
    return;
}

registerMessage.textContent = 'Account created successfully!';

window.location.href = 'login.html';

} catch (error) {

    registerMessage.textContent = 'Something went wrong. Please try again.';
    console.error(error);

    }
});