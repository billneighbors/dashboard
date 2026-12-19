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

navigator.geolocation.getCurrentPosition(showWeather, weatherLocationError);
