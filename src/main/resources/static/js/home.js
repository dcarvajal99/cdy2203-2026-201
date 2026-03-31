document.addEventListener('DOMContentLoaded', function() {
    var token = localStorage.getItem('jwtToken');

    if (token) {
        document.getElementById('btnPatients').style.display = 'inline-block';
        document.getElementById('btnAppointments').style.display = 'inline-block';
        document.getElementById('btnPets').style.display = 'inline-block';
        document.getElementById('btnLogout').style.display = 'inline-block';
    } else {
        document.getElementById('btnLogin').style.display = 'inline-block';
    }

    document.getElementById('btnLogout').addEventListener('click', function() {
        localStorage.removeItem('jwtToken');
        window.location.reload();
    });
});
