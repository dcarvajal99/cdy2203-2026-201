document.getElementById('loginForm').addEventListener('submit', async function(event) {
    event.preventDefault();
    var username = document.getElementById('username').value;
    var password = document.getElementById('password').value;

    try {
        var response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: username, password: password })
        });

        if (!response.ok) {
            var errorText = await response.text();
            document.getElementById('errorMessage').textContent = errorText;
            return;
        }

        var data = await response.json();
        localStorage.setItem('jwtToken', data.token);
        window.location.href = '/home';
    } catch (error) {
        document.getElementById('errorMessage').textContent = 'Error de conexion al backend.';
    }
});
