const API_KEY = 'c1448e7480eba894ed75d315c23f5e6a'; // 👈 paste your OpenWeatherMap key
const BASE = 'https://api.openweathermap.org/data/2.5';

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const errorMsg  = document.getElementById('errorMsg');
const loader    = document.getElementById('loader');
const dashboard = document.getElementById('dashboard');
const forecast  = document.getElementById('forecast');

searchBtn.addEventListener('click', search);
cityInput.addEventListener('keydown', e => { if (e.key === 'Enter') search(); });

async function search() {
  const city = cityInput.value.trim();
  if (!city) return showError('Please enter a city name');

  showError('');
  showLoader(true);
  dashboard.classList.add('hidden');

  try {
    const [current, fore] = await Promise.all([
      fetchData(`${BASE}/weather?q=${city}&appid=${API_KEY}&units=metric`),
      fetchData(`${BASE}/forecast?q=${city}&appid=${API_KEY}&units=metric`)
    ]);

    renderCurrent(current);
    renderForecast(fore);
    dashboard.classList.remove('hidden');

  } catch (err) {
    showError(err.message);
  } finally {
    showLoader(false);
  }
}

async function fetchData(url) {
  const res = await fetch(url);
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.message || 'Something went wrong');
  }
  return res.json();
}

function renderCurrent(data) {
  document.getElementById('cityName').textContent = `${data.name}, ${data.sys.country}`;
  document.getElementById('temp').textContent     = `🌡 ${Math.round(data.main.temp)}°C  —  feels like ${Math.round(data.main.feels_like)}°C`;
  document.getElementById('desc').textContent     = `☁️  ${data.weather[0].description}`;
  document.getElementById('humidity').textContent = `💧 Humidity: ${data.main.humidity}%`;
  document.getElementById('wind').textContent     = `🌬 Wind: ${data.wind.speed} km/h`;
}

function renderForecast(data) {
  forecast.innerHTML = '';
  const daily = data.list.filter((_, i) => i % 8 === 0);
  daily.forEach(item => {
    const date = new Date(item.dt * 1000).toLocaleDateString('en', {
      weekday: 'short', month: 'short', day: 'numeric'
    });
    forecast.innerHTML += `
      <div class="forecast-card">
        <p>${date}</p>
        <p>${item.weather[0].description}</p>
        <p>🔼 ${Math.round(item.main.temp_max)}°C</p>
        <p>🔽 ${Math.round(item.main.temp_min)}°C</p>
      </div>`;
  });
}

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.classList.toggle('hidden', !msg);
}

function showLoader(on) {
  loader.classList.toggle('hidden', !on);
}