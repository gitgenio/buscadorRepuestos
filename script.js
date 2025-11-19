const sheetUrl = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vS2VRmx9WOoETcpNW42fhvTijbLcIXqH0mu8HOj_FqNuWBQvyPjpzhxICzMIeke5KLftaVjNLZ3z56q/pub?gid=0&single=true&output=csv';
let data = [];

async function loadData() {
  const response = await fetch(sheetUrl);
  const csvText = await response.text();
  const rows = csvText.split('\n').map(r => r.split(',').map(c => c.trim()));
  
  const headers = rows.shift(); // ["Nombre", "Categoria", "Cantidad", "Image_url"]
  data = rows.map(row => {
    const obj = {};
    headers.forEach((h, i) => obj[h] = row[i]);
    return obj;
  });
  showCategories();
}

const searchInput = document.getElementById('searchInput');
const suggestions = document.getElementById('suggestions');
const results = document.getElementById('results');

searchInput.addEventListener('input', () => {
  const term = searchInput.value.toLowerCase();
  suggestions.innerHTML = '';

  if (!term) {
    suggestions.style.display = 'none';
    return;
  }

  const matches = data.filter(item =>
    item.Nombre.toLowerCase().includes(term) ||
    item.Categoria.toLowerCase().includes(term)
  );

  matches.slice(0, 10).forEach(item => {
    const div = document.createElement('div');
    div.classList.add('suggestion-item');
    div.textContent = `${item.Nombre} (${item.Categoria})`;
    div.addEventListener('click', () => {
      searchInput.value = item.Nombre;
      showResult(item);
      suggestions.style.display = 'none';
    });
    suggestions.appendChild(div);
  });

  suggestions.style.display = matches.length ? 'block' : 'none';
});

searchInput.addEventListener('keypress', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    const term = searchInput.value.toLowerCase();
    const match = data.find(item =>
      item.Nombre.toLowerCase() === term ||
      item.Categoria.toLowerCase() === term
    );
    if (match) showResult(match);
    else results.innerHTML = '<p>No se encontró resultado exacto.</p>';
    suggestions.style.display = 'none';
  }
});

function showResult(item) {
  results.innerHTML = `
    <h2>${item.Nombre}</h2>
    <p>Categoría: ${item.Categoria}</p>
    <p>Cantidad: ${item.Cantidad}</p>
    <img src="${item.image_url}" alt="${item.Nombre}">
  `;
}

function showCategories() {
  const categories = [...new Set(data.map(item => item.Categoria))];
  results.innerHTML = `<h2>Categorías</h2>`;
  const list = document.createElement('div');
  list.classList.add('category-list');

  categories.forEach(cat => {
    const div = document.createElement('div');
    div.classList.add('category-item');
    div.textContent = cat;
    div.addEventListener('click', () => showImagesByCategory(cat));
    list.appendChild(div);
  });
  results.appendChild(list);
}

function showImagesByCategory(category) {
  const filtered = data.filter(item => item.Categoria === category);
  results.innerHTML = `<h2>${category}</h2>`;
  const list = document.createElement('div');
  list.classList.add('image-list');

  filtered.forEach(item => {
    const div = document.createElement('div');
    div.classList.add('image-item');
    div.textContent = item.Nombre;
    div.addEventListener('click', () => showResult(item));
    list.appendChild(div);
  });
  results.appendChild(list);
}

// Cargar todo al inicio
loadData();
