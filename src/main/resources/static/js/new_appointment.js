async function loadPatientsOptions() {
    var token = localStorage.getItem('jwtToken');
    if (!token) {
        window.location.href = '/login';
        return;
    }

    try {
        var response = await fetch('/api/patients', {
            headers: { 'Authorization': 'Bearer ' + token }
        });

        if (!response.ok) {
            localStorage.removeItem('jwtToken');
            window.location.href = '/login';
            return;
        }

        var patients = await response.json();
        var select = document.getElementById('patientId');
        patients.forEach(function(patient) {
            var option = document.createElement('option');
            option.value = patient.id;
            option.textContent = patient.name;
            select.appendChild(option);
        });
    } catch (err) {
        document.getElementById('errorAppointment').textContent = 'Error cargando lista de pacientes.';
    }
}

document.getElementById('appointmentForm').addEventListener('submit', async function(event) {
    event.preventDefault();
    var token = localStorage.getItem('jwtToken');
    if (!token) { window.location.href = '/login'; return; }

    var body = {
        patientId: parseInt(document.getElementById('patientId').value, 10),
        date: document.getElementById('date').value,
        time: document.getElementById('time').value,
        reason: document.getElementById('reason').value,
        veterinarian: document.getElementById('veterinarian').value
    };

    try {
        var response = await fetch('/api/appointments', {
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
            document.getElementById('errorAppointment').textContent = 'Error: ' + err;
            return;
        }

        window.location.href = '/appointments';
    } catch (err) {
        document.getElementById('errorAppointment').textContent = 'Error al agendar cita.';
    }
});

loadPatientsOptions();
