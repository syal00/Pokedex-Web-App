const pokemonGallery = document.getElementById('pokemon-gallery');
const pokemonDetails = document.getElementById('pokemon-details');
const caughtPokemonContainer = document.getElementById('caught-pokemon');
const caughtRoomContainer = document.getElementById('caught-room-container');
const loadMoreBtn = document.getElementById('load-more');

let nextUrl = "https://pokeapi.co/api/v2/pokemon?limit=20";
let caughtPokemon = JSON.parse(localStorage.getItem('caughtPokemon')) || [];

function fetchPokemon(url) {
    fetch(url)
        .then(response => response.json())
        .then(data => {
            nextUrl = data.next;
            data.results.forEach(pokemon => {
                fetch(pokemon.url)
                    .then(res => res.json())
                    .then(fullData => {
                        const enrichedPokemon = {
                            name: fullData.name,
                            id: fullData.id,
                        };
                        displayPokemon(enrichedPokemon);
                    });
            });
        });
}

function displayPokemon(pokemon) {
    const card = document.createElement('div');
    card.className = 'pokemon-card';
    card.setAttribute('data-name', pokemon.name);
    card.setAttribute('data-id', pokemon.id);

    const isCaught = caughtPokemon.some(p => p.name === pokemon.name);

    card.innerHTML = `
        <div class="pokemon-thumbnail ${isCaught ? 'caught-pokemon' : ''}">
            <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png" alt="${pokemon.name}">
            ${isCaught ? '<div class="caught-overlay">✔</div>' : ''}
        </div>
        <p>${pokemon.name} ${isCaught ? '<span class="caught-label">Caught</span>' : ''}</p>
    `;

    card.addEventListener('click', () => showDetails(pokemon));
    pokemonGallery.appendChild(card);
}

function showDetails(pokemon) {
    fetch(`https://pokeapi.co/api/v2/pokemon/${pokemon.name}`)
        .then(response => response.json())
        .then(data => {
            const isCaught = caughtPokemon.some(p => p.name === data.name);

            pokemonDetails.innerHTML = `
                <h3>${data.name}</h3>
                <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${data.id}.png">
                <p>Abilities: ${data.abilities.map(a => a.ability.name).join(', ')}</p>
                <p>Type: ${data.types.map(t => t.type.name).join(', ')}</p>
                <button onclick="toggleCatchRelease('${data.name}', ${data.id})">
                    ${isCaught ? 'Release' : 'Catch'}
                </button>
            `;
            pokemonDetails.style.display = 'block';
        });
}

function toggleCatchRelease(name, id) {
    const index = caughtPokemon.findIndex(p => p.name === name);
    if (index === -1) {
        caughtPokemon.push({ name, id });
    } else {
        caughtPokemon.splice(index, 1);
    }
    localStorage.setItem('caughtPokemon', JSON.stringify(caughtPokemon));
    updateUI();
    pokemonDetails.style.display = 'none';
}

function updateUI() {
    document.querySelectorAll('.pokemon-card').forEach(card => {
        const name = card.getAttribute('data-name');
        const id = card.getAttribute('data-id');
        const isCaught = caughtPokemon.some(p => p.name === name);

        const label = isCaught ? `<span class="caught-label">Caught</span>` : '';
        card.querySelector('p').innerHTML = `${name} ${label}`;

        const overlay = isCaught ? '<div class="caught-overlay">✔</div>' : '';
        const thumbnail = card.querySelector('.pokemon-thumbnail');
        if (thumbnail) {
            thumbnail.innerHTML = `
                <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png" alt="${name}">
                ${overlay}
            `;
            thumbnail.classList.toggle('caught-pokemon', isCaught);
        }
    });

    displayCaughtPokemon();
}

function displayCaughtPokemon() {
    caughtPokemonContainer.innerHTML = '';
    caughtRoomContainer.style.display = caughtPokemon.length ? 'block' : 'none';

    caughtPokemon
        .sort((a, b) => a.name.localeCompare(b.name))
        .forEach(pokemon => {
            const card = document.createElement('div');
            card.className = 'pokemon-card';
            card.innerHTML = `
                <div class="pokemon-thumbnail">
                    <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png" alt="${pokemon.name}">
                    <div class="caught-overlay">✔</div>
                </div>
                <p>${pokemon.name} <span class="caught-label">Caught</span></p>
                <button onclick="releasePokemon('${pokemon.name}')">Release</button>
            `;
            caughtPokemonContainer.appendChild(card);
        });
}

function releasePokemon(name) {
    caughtPokemon = caughtPokemon.filter(p => p.name !== name);
    localStorage.setItem('caughtPokemon', JSON.stringify(caughtPokemon));
    updateUI();
}

loadMoreBtn.addEventListener('click', () => fetchPokemon(nextUrl));
fetchPokemon(nextUrl);
updateUI();

document.addEventListener('click', (e) => {
    if (!pokemonDetails.contains(e.target) && !e.target.closest('.pokemon-card')) {
        pokemonDetails.style.display = 'none';
    }
});
