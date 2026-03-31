async function loadPatients() {
    var token = localStorage.getItem('jwtToken');
    if (!token) {
        window.location.href = '/login';
        return;
    }

    try {
        var response = await fetch('/api/patients', {
            headers: { 'Authorization': 'Bearer ' + token }
        });

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem('jwtToken');
            window.location.href = '/login';
            return;
        }

        var patients = await response.json();
        var tbody = document.getElementById('patientsTableBody');
        tbody.innerHTML = '';

        if (!patients.length) {
            tbody.innerHTML = '<tr><td colspan="6">No hay pacientes registrados.</td></tr>';
            return;
        }

        patients.forEach(function(patient) {
            var row = document.createElement('tr');
            row.innerHTML = '<td>' + patient.id + '</td><td>' + patient.name + '</td><td>' + patient.species + '</td><td>' + patient.breed + '</td><td>' + patient.age + '</td><td>' + patient.owner + '</td>';
            tbody.appendChild(row);
        });
    } catch (error) {
        document.getElementById('patientsTableBody').innerHTML = '<tr><td colspan="6">Error cargando pacientes.</td></tr>';
    }
}

loadPatients();
