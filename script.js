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

// Place name (data from bigdatacloud.com, served from api-bdc.io, no key needed).
// Their free terms only allow the device's own current location, which is what we send.
async function showPlace(position) {
  const url = 'https://api-bdc.io/data/reverse-geocode-client'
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

// Draw a list of tasks. Used by the To-do card and by each project's tasks.
// list is the <ul> to fill, tasks is the array, save is the function that stores it.
function showTodoList(list, tasks, save) {
  list.replaceChildren();

  tasks.forEach(function (task, index) {
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.addEventListener('change', function () {
      task.done = checkbox.checked;
      save();
      showTodoList(list, tasks, save);
    });

    const text = document.createElement('span');
    text.textContent = task.text;
    if (task.done) {
      text.className = 'done';
    }

    const label = document.createElement('label');
    label.className = 'item-name';
    label.append(checkbox, ' ', text);

    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', function () {
      tasks.splice(index, 1);
      save();
      showTodoList(list, tasks, save);
    });

    const item = document.createElement('li');
    item.append(label, deleteButton);
    list.append(item);
  });
}

const todoList = document.getElementById('todo-list');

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
  showTodoList(todoList, todos, saveTodos);
});

showTodoList(todoList, todos, saveTodos);

// Projects (saved in this browser's localStorage, like the to-do list)
const projectStatuses = ['Idea', 'In progress', 'Paused', 'Done'];
let projects = JSON.parse(localStorage.getItem('projects')) || [];

function saveProjects() {
  localStorage.setItem('projects', JSON.stringify(projects));
}

// Only web links become clickable, so a saved link can never run code.
function isWebLink(url) {
  return url.startsWith('https://') || url.startsWith('http://');
}

function fillStatusOptions(select) {
  projectStatuses.forEach(function (statusName) {
    const option = document.createElement('option');
    option.textContent = statusName;
    select.append(option);
  });
}

function showProjects() {
  const list = document.getElementById('project-list');
  list.replaceChildren();

  projects.forEach(function (project, index) {
    // The project name opens its details
    const name = document.createElement('button');
    name.type = 'button';
    name.className = 'item-name project-open';
    name.textContent = project.name;
    name.addEventListener('click', function () {
      showProjectDetail(project);
    });

    const status = document.createElement('select');
    fillStatusOptions(status);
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
  projects.push({ name: name, link: linkInput.value.trim(), status: 'In progress', description: '', todos: [] });
  nameInput.value = '';
  linkInput.value = '';
  saveProjects();
  showProjects();
});

showProjects();

// Project details: shown in the same card in place of the project list
const projectListView = document.getElementById('project-list-view');
const projectDetail = document.getElementById('project-detail');
const projectStatus = document.getElementById('project-status');
const projectUrl = document.getElementById('project-url');
const projectDescription = document.getElementById('project-description');
const projectTodoList = document.getElementById('project-todo-list');
let openProject = null;

fillStatusOptions(projectStatus);

function showProjectDetail(project) {
  openProject = project;
  // Projects saved before details existed have no description or tasks yet
  if (project.description === undefined) {
    project.description = '';
  }
  if (project.todos === undefined) {
    project.todos = [];
  }

  document.getElementById('project-title').textContent = project.name;
  projectStatus.value = project.status;
  if (isWebLink(project.link)) {
    projectUrl.href = project.link;
    projectUrl.textContent = project.link;
    projectUrl.hidden = false;
  } else {
    projectUrl.hidden = true;
  }
  projectDescription.value = project.description;
  showTodoList(projectTodoList, project.todos, saveProjects);

  projectListView.hidden = true;
  projectDetail.hidden = false;
}

document.getElementById('project-back').addEventListener('click', function () {
  openProject = null;
  projectDetail.hidden = true;
  projectListView.hidden = false;
  showProjects(); // the status may have changed
});

projectStatus.addEventListener('change', function () {
  openProject.status = projectStatus.value;
  saveProjects();
});

// Save the description as you type
projectDescription.addEventListener('input', function () {
  openProject.description = projectDescription.value;
  saveProjects();
});

document.getElementById('project-todo-form').addEventListener('submit', function (event) {
  event.preventDefault();
  const input = document.getElementById('project-todo-input');
  const text = input.value.trim();
  if (text === '') {
    return;
  }
  openProject.todos.push({ text: text, done: false });
  input.value = '';
  saveProjects();
  showTodoList(projectTodoList, openProject.todos, saveProjects);
});

// Quick links (saved in this browser's localStorage)
let quickLinks = JSON.parse(localStorage.getItem('quickLinks')) || [];

function saveQuickLinks() {
  localStorage.setItem('quickLinks', JSON.stringify(quickLinks));
}

function showQuickLinks() {
  const list = document.getElementById('link-list');
  list.replaceChildren();

  quickLinks.forEach(function (quickLink, index) {
    let link;
    if (isWebLink(quickLink.url)) {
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
  { id: 'card-clock', x: 0, y: 0, w: 3, h: 4 },
  { id: 'card-weather', x: 3, y: 0, w: 9, h: 4 },
  { id: 'card-links', x: 0, y: 4, w: 4, h: 6 },
  { id: 'card-todo', x: 4, y: 4, w: 4, h: 6 },
  { id: 'card-projects', x: 8, y: 4, w: 4, h: 6 }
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

// Moving cards
let draggedCard = null;
let grabOffsetX = 0;
let grabOffsetY = 0;

// Width of one column in pixels, which changes with the window size
function columnWidth() {
  const boardWidth = board.getBoundingClientRect().width;
  return (boardWidth - 2 * boardPadding - (columns - 1) * gap) / columns;
}

// Work out which square the dragged card's top-left corner is over
function squareUnderPointer(event) {
  const rect = board.getBoundingClientRect();
  const x = Math.round((event.clientX - grabOffsetX - rect.left - boardPadding) / (columnWidth() + gap));
  const y = Math.round((event.clientY - grabOffsetY - rect.top - boardPadding) / (rowHeight + gap));
  return {
    x: Math.min(Math.max(x, 0), columns - draggedCard.w),
    y: Math.max(y, 0)
  };
}

// Press anywhere on a card and drag to move it, except on things you type in or click
const wideScreen = window.matchMedia('(min-width: 900px)'); // must match style.css
const notForMoving = 'input, textarea, button, select, a, label, .resize-handle';
let moveStartX = 0;
let moveStartY = 0;

document.querySelectorAll('.card').forEach(function (element) {
  element.addEventListener('pointerdown', function (event) {
    if (!wideScreen.matches || event.target.closest(notForMoving)) {
      return;
    }
    // Pressing on the scrollbar should scroll, not move the card
    const body = element.querySelector('.card-body');
    if (event.target === body && event.offsetX > body.clientWidth) {
      return;
    }
    event.preventDefault(); // stops the browser from selecting text while you move
    draggedCard = layout.find(function (card) {
      return card.id === element.id;
    });
    const cardRect = element.getBoundingClientRect();
    grabOffsetX = event.clientX - cardRect.left;
    grabOffsetY = event.clientY - cardRect.top;
    moveStartX = event.clientX;
    moveStartY = event.clientY;
    element.classList.add('moving');
    element.setPointerCapture(event.pointerId);
  });

  element.addEventListener('pointermove', function (event) {
    if (!draggedCard || draggedCard.id !== element.id) {
      return;
    }
    // The card follows the mouse; the outline shows which squares it will land on
    const dx = event.clientX - moveStartX;
    const dy = event.clientY - moveStartY;
    element.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';
    const spot = squareUnderPointer(event);
    placeOnBoard(preview, { x: spot.x, y: spot.y, w: draggedCard.w, h: draggedCard.h });
    preview.hidden = false;
  });

  element.addEventListener('pointerup', function (event) {
    if (!draggedCard || draggedCard.id !== element.id) {
      return;
    }
    const spot = squareUnderPointer(event);
    draggedCard.x = spot.x;
    draggedCard.y = spot.y;
    element.style.transform = '';
    element.classList.remove('moving');
    preview.hidden = true;
    pushOthersDown(draggedCard);
    showLayout();
    saveLayout();
    draggedCard = null;
  });
});

// Resizing: drag a card's bottom-right corner to change its size in whole squares.
// The card and the cards around it update live while you drag.
const minWidth = 2;
const minHeight = 2;
let resizingCard = null;
let resizeStartX = 0;
let resizeStartY = 0;
let layoutBeforeResize = [];

document.querySelectorAll('.resize-handle').forEach(function (handle) {
  handle.addEventListener('pointerdown', function (event) {
    event.preventDefault(); // stops the browser from selecting text while you resize
    const element = handle.closest('.card');
    resizingCard = layout.find(function (card) {
      return card.id === element.id;
    });
    resizeStartX = event.clientX;
    resizeStartY = event.clientY;
    // Remember where every card was, so cards pushed down can move back up if you shrink again
    layoutBeforeResize = layout.map(function (card) {
      return Object.assign({}, card);
    });
    // Keep sending pointer events to this handle even when the mouse leaves it
    handle.setPointerCapture(event.pointerId);
  });

  handle.addEventListener('pointermove', function (event) {
    if (!resizingCard) {
      return;
    }
    // Start again from the layout as it was before this resize began
    layout.forEach(function (card) {
      const before = layoutBeforeResize.find(function (item) {
        return item.id === card.id;
      });
      Object.assign(card, before);
    });

    const extraColumns = Math.round((event.clientX - resizeStartX) / (columnWidth() + gap));
    const extraRows = Math.round((event.clientY - resizeStartY) / (rowHeight + gap));
    resizingCard.w = Math.min(Math.max(resizingCard.w + extraColumns, minWidth), columns - resizingCard.x);
    resizingCard.h = Math.max(resizingCard.h + extraRows, minHeight);
    pushOthersDown(resizingCard);

    // Only update positions here; showLayout also reorders the page, which would stop the resize
    layout.forEach(function (card) {
      placeOnBoard(document.getElementById(card.id), card);
    });
  });

  handle.addEventListener('pointerup', function () {
    if (!resizingCard) {
      return;
    }
    showLayout();
    saveLayout();
    resizingCard = null;
  });
});
