var currentPets = [];

function getToken() {
    return localStorage.getItem('jwtToken');
}

function escapeHtml(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function showMessage(text, isError) {
    var message = document.getElementById('petsMessage');
    message.textContent = text;
    message.className = isError ? 'error-text' : '';
}

function getPetById(id) {
    return currentPets.find(function(p) { return Number(p.id) === Number(id); });
}

function getPrimaryPhoto(pet) {
    if (!pet || !pet.photos) return '';
    if (Array.isArray(pet.photos) && pet.photos.length > 0) return String(pet.photos[0] || '').trim();
    if (typeof pet.photos === 'string') return pet.photos.trim();
    return '';
}

function renderPets(pets) {
    var tbody = document.getElementById('petsTableBody');
    tbody.innerHTML = '';

    if (!pets.length) {
        tbody.innerHTML = '<tr><td colspan="10">No hay mascotas para mostrar.</td></tr>';
        return;
    }

    pets.forEach(function(pet) {
        var photo = getPrimaryPhoto(pet);
        var isUnavailable = pet.status === 'unavailable';
        var isAdopted = pet.status === 'adopted';
        var cannotAdopt = isAdopted || isUnavailable;
        var cannotSetUnavailable = isUnavailable || isAdopted;
        var row = document.createElement('tr');
        row.innerHTML =
            '<td>' + escapeHtml(pet.id) + '</td>' +
            '<td>' +
                (photo
                    ? '<img class="pet-photo" src="' + escapeHtml(photo) + '" alt="Foto de ' + escapeHtml(pet.name || 'mascota') + '" loading="lazy" />'
                    : '<span class="pet-photo-empty">Sin foto</span>') +
            '</td>' +
            '<td>' + escapeHtml(pet.name) + '</td>' +
            '<td>' + escapeHtml(pet.species) + '</td>' +
            '<td>' + escapeHtml(pet.breed) + '</td>' +
            '<td>' + escapeHtml(pet.age) + '</td>' +
            '<td>' + escapeHtml(pet.gender) + '</td>' +
            '<td>' + escapeHtml(pet.location || '-') + '</td>' +
            '<td>' + escapeHtml(pet.status || 'available') + '</td>' +
            '<td>' +
                '<button class="btn btn-primary" type="button" data-action="adopt" data-id="' + Number(pet.id) + '" ' +
                    (cannotAdopt ? 'disabled' : '') +
                '>Adoptar</button> ' +
                '<button class="btn btn-secondary" type="button" data-action="unavailable" data-id="' + Number(pet.id) + '" ' +
                    (cannotSetUnavailable ? 'disabled' : '') +
                '>No disponible</button> ' +
                '<button class="btn btn-secondary" type="button" data-action="delete" data-id="' + Number(pet.id) + '">Eliminar</button>' +
            '</td>';
        tbody.appendChild(row);
    });
}

async function fetchPets(endpoint) {
    showMessage('Cargando mascotas...', false);
    var response = await fetch(endpoint);
    if (!response.ok) {
        throw new Error('No se pudieron obtener mascotas (' + response.status + ')');
    }

    var pets = await response.json();
    currentPets = Array.isArray(pets) ? pets : [];
    renderPets(currentPets);
    showMessage('Se encontraron ' + currentPets.length + ' mascotas.', false);
}

async function loadAvailablePets() {
    try {
        await fetchPets('/api/pets/available');
    } catch (error) {
        showMessage(error.message, true);
        document.getElementById('petsTableBody').innerHTML = '<tr><td colspan="10">Error cargando mascotas.</td></tr>';
    }
}

async function searchPets(event) {
    event.preventDefault();
    var params = new URLSearchParams();
    var species = document.getElementById('species').value.trim();
    var gender = document.getElementById('gender').value;
    var location = document.getElementById('location').value.trim();
    var age = document.getElementById('age').value;
    var status = document.getElementById('status').value;

    if (species) params.append('species', species);
    if (gender) params.append('gender', gender);
    if (location) params.append('location', location);
    if (age) params.append('age', age);
    if (status) params.append('status', status);

    var endpoint = '/api/pets/search' + (params.toString() ? ('?' + params.toString()) : '');
    try {
        await fetchPets(endpoint);
    } catch (error) {
        showMessage(error.message, true);
        document.getElementById('petsTableBody').innerHTML = '<tr><td colspan="10">Error en busqueda de mascotas.</td></tr>';
    }
}

async function markAsAdopted(id) {
    var token = getToken();
    if (!token) { window.location.href = '/login'; return; }

    var selectedPet = getPetById(id);
    if (!selectedPet) { showMessage('No se encontro la mascota seleccionada.', true); return; }

    var payload = Object.assign({}, selectedPet, { status: 'adopted' });

    try {
        var response = await fetch('/api/pets/' + id, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
            body: JSON.stringify(payload)
        });

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem('jwtToken');
            window.location.href = '/login';
            return;
        }

        if (!response.ok) {
            var errText = await response.text();
            throw new Error('No se pudo actualizar mascota: ' + errText);
        }

        await loadAvailablePets();
        showMessage('Mascota marcada como adoptada.', false);
    } catch (error) {
        showMessage(error.message, true);
    }
}

async function markAsUnavailable(id) {
    var token = getToken();
    if (!token) { window.location.href = '/login'; return; }

    var selectedPet = getPetById(id);
    if (!selectedPet) { showMessage('No se encontro la mascota seleccionada.', true); return; }

    var payload = Object.assign({}, selectedPet, { status: 'unavailable' });

    try {
        var response = await fetch('/api/pets/' + id, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
            body: JSON.stringify(payload)
        });

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem('jwtToken');
            window.location.href = '/login';
            return;
        }

        if (!response.ok) {
            var errText = await response.text();
            throw new Error('No se pudo actualizar mascota: ' + errText);
        }

        await loadAvailablePets();
        showMessage('Mascota marcada como no disponible.', false);
    } catch (error) {
        showMessage(error.message, true);
    }
}

async function deletePet(id) {
    var token = getToken();
    if (!token) { window.location.href = '/login'; return; }

    if (!window.confirm('Deseas eliminar esta mascota?')) return;

    try {
        var response = await fetch('/api/pets/' + id, {
            method: 'DELETE',
            headers: { 'Authorization': 'Bearer ' + token }
        });

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem('jwtToken');
            window.location.href = '/login';
            return;
        }

        if (!response.ok) {
            var errText = await response.text();
            throw new Error('No se pudo eliminar mascota: ' + errText);
        }

        currentPets = currentPets.filter(function(pet) { return Number(pet.id) !== Number(id); });
        renderPets(currentPets);
        showMessage('Mascota eliminada correctamente.', false);
    } catch (error) {
        showMessage(error.message, true);
    }
}

document.getElementById('searchForm').addEventListener('submit', searchPets);

document.getElementById('btnLoadAll').addEventListener('click', async function() {
    try {
        await fetchPets('/api/pets');
    } catch (error) {
        showMessage(error.message, true);
    }
});

document.getElementById('btnReset').addEventListener('click', async function() {
    document.getElementById('searchForm').reset();
    document.getElementById('status').value = 'available';
    await loadAvailablePets();
});

document.getElementById('petsTableBody').addEventListener('click', function(e) {
    var button = e.target.closest('button[data-action]');
    if (!button) return;
    var action = button.getAttribute('data-action');
    var id = Number(button.getAttribute('data-id'));
    if (action === 'adopt') markAsAdopted(id);
    else if (action === 'unavailable') markAsUnavailable(id);
    else if (action === 'delete') deletePet(id);
});

loadAvailablePets();
