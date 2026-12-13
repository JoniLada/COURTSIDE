
const loginForm = document.getElementById('login-form');
const loginMessage = document.getElementById('login-message');

loginForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {

        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            loginMessage.textContent = data.error;
            return;
        }

        loginMessage.textContent = 'Login successful!';

        if (data.user.role === 'coach') {
            window.location.href = 'coach-dashboard.html';
        } else {
            window.location.href = 'player-dashboard.html';
        }

    } catch (error) {
        loginMessage.textContent = 'Something went wrong. Please try again.';
        console.error(error);
    }

});
