// Clock
function updateClock() {
  const now = new Date();
  document.getElementById('clock-time').textContent = now.toLocaleTimeString();
  document.getElementById('clock-date').textContent = now.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

updateClock();
setInterval(updateClock, 1000);

// Weather (data from open-meteo.com, no key needed)
const weatherCodes = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Depositing rime fog',
  51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
  56: 'Light freezing drizzle', 57: 'Dense freezing drizzle',
  61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
  66: 'Light freezing rain', 67: 'Heavy freezing rain',
  71: 'Slight snowfall', 73: 'Moderate snowfall', 75: 'Heavy snowfall', 77: 'Snow grains',
  80: 'Slight rain showers', 81: 'Moderate rain showers', 82: 'Violent rain showers',
  85: 'Slight snow showers', 86: 'Heavy snow showers',
  95: 'Thunderstorm', 96: 'Thunderstorm with slight hail', 97: 'Heavy thunderstorm',
  99: 'Thunderstorm with heavy hail'
};

async function showWeather(position) {
  const weatherBox = document.getElementById('weather');
  const url = 'https://api.open-meteo.com/v1/forecast'
    + '?latitude=' + position.coords.latitude
    + '&longitude=' + position.coords.longitude
    + '&current=temperature_2m,weather_code'
    + '&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset'
    + '&temperature_unit=fahrenheit&timezone=auto&forecast_days=5';

  try {
    const response = await fetch(url);
    const data = await response.json();
    const now = Math.round(data.current.temperature_2m);
    const high = Math.round(data.daily.temperature_2m_max[0]);
    const low = Math.round(data.daily.temperature_2m_min[0]);
    const description = weatherCodes[data.current.weather_code] || 'Unknown';
    weatherBox.textContent = now + '°F, ' + description + ' (high ' + high + '°, low ' + low + '°)';

    const sunrise = new Date(data.daily.sunrise[0]).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const sunset = new Date(data.daily.sunset[0]).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    document.getElementById('sun').textContent = 'Sunrise ' + sunrise + ' · Sunset ' + sunset;

    showForecast(data.daily);
  } catch (error) {
    weatherBox.textContent = 'Could not load the weather.';
  }
}

function showForecast(daily) {
  const list = document.getElementById('forecast');
  list.replaceChildren();

  daily.time.forEach(function (date, index) {
    let dayName = 'Today';
    if (index > 0) {
      // Adding T00:00 makes the date count as local time, so the weekday is right.
      dayName = new Date(date + 'T00:00').toLocaleDateString([], { weekday: 'short' });
    }

    const day = document.createElement('div');
    day.className = 'forecast-day';
    day.textContent = dayName;

    const description = document.createElement('div');
    description.textContent = weatherCodes[daily.weather_code[index]] || 'Unknown';

    const temps = document.createElement('div');
    temps.textContent = Math.round(daily.temperature_2m_max[index]) + '° / '
      + Math.round(daily.temperature_2m_min[index]) + '°';

    const item = document.createElement('li');
    item.append(day, description, temps);
    list.append(item);
  });
}

function weatherLocationError() {
  document.getElementById('weather').textContent = 'Allow location access to see the weather.';
}

// Place name (data from bigdatacloud.com, no key needed).
// Their free terms only allow the device's own current location, which is what we send.
async function showPlace(position) {
  const url = 'https://api.bigdatacloud.net/data/reverse-geocode-client'
    + '?latitude=' + position.coords.latitude
    + '&longitude=' + position.coords.longitude
    + '&localityLanguage=en';

  try {
    const response = await fetch(url);
    const data = await response.json();
    const city = data.city || data.locality;
    const state = (data.principalSubdivisionCode || '').split('-').pop();
    const parts = [city, state, data.countryCode].filter(Boolean);
    document.getElementById('place').textContent = parts.join(', ');
  } catch (error) {
    // If the place name can't be found, just leave it blank; the weather still shows.
  }
}

navigator.geolocation.getCurrentPosition(function (position) {
  showPlace(position);
  showWeather(position);
}, weatherLocationError, { enableHighAccuracy: true });

// To-do list (saved in this browser's localStorage, so it survives a reload)
let todos = JSON.parse(localStorage.getItem('todos')) || [];

function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function showTodos() {
  const list = document.getElementById('todo-list');
  list.replaceChildren();

  todos.forEach(function (todo, index) {
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.done;
    checkbox.addEventListener('change', function () {
      todo.done = checkbox.checked;
      saveTodos();
      showTodos();
    });

    const text = document.createElement('span');
    text.textContent = todo.text;
    if (todo.done) {
      text.className = 'done';
    }

    const label = document.createElement('label');
    label.className = 'item-name';
    label.append(checkbox, ' ', text);

    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', function () {
      todos.splice(index, 1);
      saveTodos();
      showTodos();
    });

    const item = document.createElement('li');
    item.append(label, deleteButton);
    list.append(item);
  });
}

document.getElementById('todo-form').addEventListener('submit', function (event) {
  event.preventDefault();
  const input = document.getElementById('todo-input');
  const text = input.value.trim();
  if (text === '') {
    return;
  }
  todos.push({ text: text, done: false });
  input.value = '';
  saveTodos();
  showTodos();
});

showTodos();

// Projects (saved in this browser's localStorage, like the to-do list)
const projectStatuses = ['Idea', 'In progress', 'Paused', 'Done'];
let projects = JSON.parse(localStorage.getItem('projects')) || [];

function saveProjects() {
  localStorage.setItem('projects', JSON.stringify(projects));
}

function showProjects() {
  const list = document.getElementById('project-list');
  list.replaceChildren();

  projects.forEach(function (project, index) {
    // Only web links become clickable, so a saved link can never run code.
    let name;
    if (project.link.startsWith('https://') || project.link.startsWith('http://')) {
      name = document.createElement('a');
      name.href = project.link;
      name.target = '_blank';
    } else {
      name = document.createElement('span');
    }
    name.className = 'item-name';
    name.textContent = project.name;

    const status = document.createElement('select');
    projectStatuses.forEach(function (statusName) {
      const option = document.createElement('option');
      option.textContent = statusName;
      status.append(option);
    });
    status.value = project.status;
    status.addEventListener('change', function () {
      project.status = status.value;
      saveProjects();
    });

    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', function () {
      projects.splice(index, 1);
      saveProjects();
      showProjects();
    });

    const item = document.createElement('li');
    item.append(name, status, deleteButton);
    list.append(item);
  });
}

document.getElementById('project-form').addEventListener('submit', function (event) {
  event.preventDefault();
  const nameInput = document.getElementById('project-name');
  const linkInput = document.getElementById('project-link');
  const name = nameInput.value.trim();
  if (name === '') {
    return;
  }
  projects.push({ name: name, link: linkInput.value.trim(), status: 'In progress' });
  nameInput.value = '';
  linkInput.value = '';
  saveProjects();
  showProjects();
});

showProjects();

// Quick links (saved in this browser's localStorage)
let quickLinks = JSON.parse(localStorage.getItem('quickLinks')) || [];

function saveQuickLinks() {
  localStorage.setItem('quickLinks', JSON.stringify(quickLinks));
}

function showQuickLinks() {
  const list = document.getElementById('link-list');
  list.replaceChildren();

  quickLinks.forEach(function (quickLink, index) {
    // Only web links become clickable, so a saved link can never run code.
    let link;
    if (quickLink.url.startsWith('https://') || quickLink.url.startsWith('http://')) {
      link = document.createElement('a');
      link.href = quickLink.url;
      link.target = '_blank';
    } else {
      link = document.createElement('span');
    }
    link.textContent = quickLink.name;

    const removeButton = document.createElement('button');
    removeButton.textContent = '×';
    removeButton.title = 'Remove ' + quickLink.name;
    removeButton.addEventListener('click', function () {
      quickLinks.splice(index, 1);
      saveQuickLinks();
      showQuickLinks();
    });

    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.append(link, removeButton);
    list.append(chip);
  });
}

document.getElementById('link-form').addEventListener('submit', function (event) {
  event.preventDefault();
  const nameInput = document.getElementById('link-name');
  const urlInput = document.getElementById('link-url');
  quickLinks.push({ name: nameInput.value.trim(), url: urlInput.value.trim() });
  nameInput.value = '';
  urlInput.value = '';
  saveQuickLinks();
  showQuickLinks();
});

showQuickLinks();

// Card board: on wide screens the page is a 12-column grid of squares.
// Each card has a column (x), row (y), width (w) and height (h), counted in squares.
// The layout is saved in localStorage.
const board = document.querySelector('main');
const preview = document.getElementById('drop-preview');
const columns = 12;
const rowHeight = 60;    // must match grid-auto-rows in style.css
const gap = 16;          // must match gap in style.css
const boardPadding = 16; // must match padding on main in style.css

const defaultLayout = [
  { id: 'card-clock', x: 0, y: 0, w: 3, h: 3 },
  { id: 'card-weather', x: 3, y: 0, w: 6, h: 5 },
  { id: 'card-links', x: 9, y: 0, w: 3, h: 5 },
  { id: 'card-todo', x: 0, y: 3, w: 3, h: 7 },
  { id: 'card-projects', x: 3, y: 5, w: 6, h: 5 }
];

// Use the saved spot for each card, or its default spot if it has none yet
const savedLayout = JSON.parse(localStorage.getItem('cardLayout')) || [];
const layout = defaultLayout.map(function (card) {
  const saved = savedLayout.find(function (item) {
    return item.id === card.id;
  });
  return saved || card;
});

function saveLayout() {
  localStorage.setItem('cardLayout', JSON.stringify(layout));
}

function overlaps(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

// Move every card that overlaps the moved card down below it,
// then do the same for each card that got moved, until nothing overlaps.
function pushOthersDown(movedCard) {
  const toCheck = [movedCard];
  while (toCheck.length > 0) {
    const card = toCheck.shift();
    layout.forEach(function (other) {
      if (other !== card && overlaps(card, other)) {
        other.y = card.y + card.h;
        toCheck.push(other);
      }
    });
  }
}

// Give an element its position; style.css turns these into grid-column and grid-row
function placeOnBoard(element, spot) {
  element.style.setProperty('--col', spot.x + 1);
  element.style.setProperty('--row', spot.y + 1);
  element.style.setProperty('--w', spot.w);
  element.style.setProperty('--h', spot.h);
}

function showLayout() {
  // Top-to-bottom, then left-to-right, so narrow screens stack cards in reading order
  layout.sort(function (a, b) {
    if (a.y !== b.y) {
      return a.y - b.y;
    }
    return a.x - b.x;
  });
  layout.forEach(function (card) {
    const element = document.getElementById(card.id);
    placeOnBoard(element, card);
    board.append(element);
  });
}

showLayout();

// Dragging
let draggedCard = null;
let grabOffsetX = 0;
let grabOffsetY = 0;

// Work out which square the dragged card's top-left corner is over
function squareUnderPointer(event) {
  const rect = board.getBoundingClientRect();
  const columnWidth = (rect.width - 2 * boardPadding - (columns - 1) * gap) / columns;
  const x = Math.round((event.clientX - grabOffsetX - rect.left - boardPadding) / (columnWidth + gap));
  const y = Math.round((event.clientY - grabOffsetY - rect.top - boardPadding) / (rowHeight + gap));
  return {
    x: Math.min(Math.max(x, 0), columns - draggedCard.w),
    y: Math.max(y, 0)
  };
}

document.querySelectorAll('.drag-handle').forEach(function (handle) {
  handle.addEventListener('dragstart', function (event) {
    const element = handle.closest('.card');
    draggedCard = layout.find(function (card) {
      return card.id === element.id;
    });
    const cardRect = element.getBoundingClientRect();
    grabOffsetX = event.clientX - cardRect.left;
    grabOffsetY = event.clientY - cardRect.top;
    element.classList.add('dragging');
    event.dataTransfer.setData('text/plain', element.id); // Firefox needs this to start a drag
    event.dataTransfer.setDragImage(element, grabOffsetX, grabOffsetY);
  });

  handle.addEventListener('dragend', function () {
    handle.closest('.card').classList.remove('dragging');
    preview.hidden = true;
    draggedCard = null;
  });
});

// The browser only allows a drop where dragover is cancelled
board.addEventListener('dragover', function (event) {
  if (!draggedCard) {
    return;
  }
  event.preventDefault();
  const spot = squareUnderPointer(event);
  placeOnBoard(preview, { x: spot.x, y: spot.y, w: draggedCard.w, h: draggedCard.h });
  preview.hidden = false;
});

board.addEventListener('drop', function (event) {
  event.preventDefault();
  if (!draggedCard) {
    return;
  }
  const spot = squareUnderPointer(event);
  draggedCard.x = spot.x;
  draggedCard.y = spot.y;
  pushOthersDown(draggedCard);
  showLayout();
  saveLayout();
});
