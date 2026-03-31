document.getElementById('patientForm').addEventListener('submit', async function(event) {
    event.preventDefault();
    var token = localStorage.getItem('jwtToken');
    if (!token) { window.location.href = '/login'; return; }

    var body = {
        name: document.getElementById('name').value,
        species: document.getElementById('species').value,
        breed: document.getElementById('breed').value,
        age: parseInt(document.getElementById('age').value, 10),
        owner: document.getElementById('owner').value
    };

    try {
        var response = await fetch('/api/patients', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
            body: JSON.stringify(body)
        });

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem('jwtToken');
            window.location.href = '/login';
            return;
        }

        if (!response.ok) {
            var err = await response.text();
            document.getElementById('errorPatient').textContent = 'Error: ' + err;
            return;
        }

        window.location.href = '/patients';
    } catch (err) {
        document.getElementById('errorPatient').textContent = 'Error al guardar paciente.';
    }
});
