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
    + '&daily=temperature_2m_max,temperature_2m_min'
    + '&temperature_unit=fahrenheit&timezone=auto&forecast_days=1';

  try {
    const response = await fetch(url);
    const data = await response.json();
    const now = Math.round(data.current.temperature_2m);
    const high = Math.round(data.daily.temperature_2m_max[0]);
    const low = Math.round(data.daily.temperature_2m_min[0]);
    const description = weatherCodes[data.current.weather_code] || 'Unknown';
    weatherBox.textContent = now + '°F, ' + description + ' (high ' + high + '°, low ' + low + '°)';
  } catch (error) {
    weatherBox.textContent = 'Could not load the weather.';
  }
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
