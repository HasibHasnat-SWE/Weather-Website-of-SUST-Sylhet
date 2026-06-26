/* ==========================================================
   SUST Sylhet Weather Dashboard
   Plain JS — fetches from OpenWeatherMap, renders to DOM.
   ========================================================== */

// ----- Configuration -----
const CONFIG = {
  // Replace with your OpenWeatherMap API key.
  // Sign up free at: https://openweathermap.org/api
  apiKey: "YOUR_API_KEY_HERE",

  // Shahjalal University of Science and Technology, Sylhet
  lat: 24.917,
  lon: 91.8311,
  cityName: "Shahjalal University of Science and Technology, Sylhet",

  // OpenWeatherMap endpoints
  currentUrl: "https://api.openweathermap.org/data/2.5/weather",
  forecastUrl: "https://api.openweathermap.org/data/2.5/forecast",

  // Auto-refresh interval (ms) — 10 minutes
  refreshInterval: 10 * 60 * 1000,
};

// ----- DOM references -----
const el = {
  app: document.getElementById("app"),
  loading: document.getElementById("loading"),
  error: document.getElementById("error"),
  errorMessage: document.getElementById("error-message"),
  currentCard: document.getElementById("current-weather"),
  metrics: document.getElementById("metrics"),
  forecastSection: document.getElementById("forecast-section"),
  forecastGrid: document.getElementById("forecast"),
  cityName: document.getElementById("city-name"),
  currentDate: document.getElementById("current-date"),
  tempValue: document.getElementById("temp-value"),
  conditionText: document.getElementById("condition-text"),
  conditionIcon: document.getElementById("condition-icon"),
  humidityValue: document.getElementById("humidity-value"),
  windValue: document.getElementById("wind-value"),
  feelsLikeValue: document.getElementById("feels-like-value"),
  visibilityValue: document.getElementById("visibility-value"),
  lastUpdated: document.getElementById("last-updated"),
};

// ----- Helpers -----

/** Build a full OpenWeatherMap icon URL from the icon code (e.g. "01d"). */
function iconUrl(iconCode) {
  return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}

/** Format a Date for display in the current card. */
function formatCurrentDate(date) {
  return date.toLocaleString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Short weekday name from a Date. */
function shortDay(date) {
  return date.toLocaleDateString("en-US", { weekday: "short" });
}

/** Short month/day from a Date. */
function shortDate(date) {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** Map OpenWeatherMap main condition -> CSS class for the body background. */
function backgroundClassFor(main) {
  switch (main) {
    case "Clear":
      return "bg-clear";
    case "Clouds":
      return "bg-clouds";
    case "Rain":
    case "Drizzle":
      return "bg-rain";
    case "Snow":
      return "bg-snow";
    case "Thunderstorm":
      return "bg-thunderstorm";
    case "Mist":
    case "Fog":
    case "Haze":
    case "Smoke":
    case "Dust":
    case "Sand":
    case "Ash":
    case "Squall":
    case "Tornado":
      return "bg-mist";
    default:
      return "";
  }
}

/** Show only the loading state, hide everything else. */
function showLoading() {
  el.loading.hidden = false;
  el.error.hidden = true;
  el.currentCard.hidden = true;
  el.metrics.hidden = true;
  el.forecastSection.hidden = true;
}

/** Show an error state with a custom message. */
function showError(message) {
  el.loading.hidden = true;
  el.error.hidden = false;
  el.errorMessage.textContent = message;
  el.currentCard.hidden = true;
  el.metrics.hidden = true;
  el.forecastSection.hidden = true;
  console.error("[SUST Weather]", message);
}

/** Reveal the populated content and update the timestamp. */
function revealContent() {
  el.loading.hidden = true;
  el.error.hidden = true;
  el.currentCard.hidden = false;
  el.metrics.hidden = false;
  el.forecastSection.hidden = false;
  el.lastUpdated.textContent = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

// ----- Fetching -----

async function fetchCurrentWeather() {
  const url = `${CONFIG.currentUrl}?lat=${CONFIG.lat}&lon=${CONFIG.lon}&units=metric&appid=${CONFIG.apiKey}`;
  const res = await fetch(url);
  if (!res.ok) {
    const detail = await res.json().catch(() => ({}));
    throw new Error(
      detail.message
        ? `OpenWeatherMap error: ${detail.message}`
        : `Failed to fetch current weather (HTTP ${res.status})`
    );
  }
  return res.json();
}

async function fetchForecast() {
  const url = `${CONFIG.forecastUrl}?lat=${CONFIG.lat}&lon=${CONFIG.lon}&units=metric&appid=${CONFIG.apiKey}`;
  const res = await fetch(url);
  if (!res.ok) {
    const detail = await res.json().catch(() => ({}));
    throw new Error(
      detail.message
        ? `OpenWeatherMap error: ${detail.message}`
        : `Failed to fetch forecast (HTTP ${res.status})`
    );
  }
  return res.json();
}

// ----- Rendering -----

function renderCurrentWeather(data) {
  el.cityName.textContent = CONFIG.cityName;
  el.currentDate.textContent = formatCurrentDate(new Date());

  const temp = Math.round(data.main.temp);
  el.tempValue.textContent = temp;

  const condition = data.weather[0];
  el.conditionText.textContent = condition.description;
  el.conditionIcon.src = iconUrl(condition.icon);
  el.conditionIcon.alt = condition.description;

  el.humidityValue.textContent = `${data.main.humidity}%`;
  el.windValue.textContent = `${data.wind.speed.toFixed(1)} m/s`;
  el.feelsLikeValue.textContent = `${Math.round(data.main.feels_like)}°C`;
  el.visibilityValue.textContent = `${(data.visibility / 1000).toFixed(1)} km`;

  // Switch background based on the dominant condition.
  document.body.className = backgroundClassFor(condition.main);
}

/**
 * Group the 3-hourly forecast into one entry per day.
 * Pick the reading closest to 12:00 local for each day's icon/condition,
 * but track min/max across the whole day for temperatures.
 */
function groupForecastByDay(list) {
  const byDay = new Map();

  for (const entry of list) {
    const date = new Date(entry.dt * 1000);
    const key = date.toISOString().slice(0, 10); // YYYY-MM-DD

    if (!byDay.has(key)) {
      byDay.set(key, {
        date,
        temps: [],
        entries: [],
      });
    }
    const bucket = byDay.get(key);
    bucket.temps.push(entry.main.temp);
    bucket.entries.push(entry);
  }

  // Pick midday (12:00) entry for each day; fall back to middle entry.
  const result = [];
  for (const bucket of byDay.values()) {
    bucket.entries.sort((a, b) => a.dt - b.dt);
    const midday =
      bucket.entries.find((e) => new Date(e.dt * 1000).getHours() === 12) ||
      bucket.entries[Math.floor(bucket.entries.length / 2)];

    result.push({
      date: bucket.date,
      high: Math.round(Math.max(...bucket.temps)),
      low: Math.round(Math.min(...bucket.temps)),
      icon: midday.weather[0].icon,
      condition: midday.weather[0].description,
    });
  }
  return result;
}

function renderForecast(data) {
  const days = groupForecastByDay(data.list);

  // Skip today — show the next 5 days.
  const todayKey = new Date().toISOString().slice(0, 10);
  const upcoming = days.filter((d) => d.date.toISOString().slice(0, 10) !== todayKey);

  const nextFive = upcoming.slice(0, 5);

  el.forecastGrid.innerHTML = "";

  nextFive.forEach((day, idx) => {
    const card = document.createElement("article");
    card.className = "forecast-day";

    // First card shows "Tomorrow" for clarity, then weekday name.
    const name =
      idx === 0
        ? "Tomorrow"
        : shortDay(day.date);

    card.innerHTML = `
      <div class="forecast-day-name">${name}</div>
      <div class="forecast-day-date">${shortDate(day.date)}</div>
      <img
        class="forecast-day-icon"
        src="${iconUrl(day.icon)}"
        alt="${day.condition}"
      />
      <div class="forecast-day-temp">
        <span class="high">${day.high}°</span>
        <span class="low">${day.low}°</span>
      </div>
      <div class="forecast-day-cond">${day.condition}</div>
    `;
    el.forecastGrid.appendChild(card);
  });
}

// ----- Bootstrap -----

async function init() {
  // Guard: make sure the user has set an API key.
  if (!CONFIG.apiKey || CONFIG.apiKey === "YOUR_API_KEY_HERE") {
    showError(
      "No API key configured. Open script.js and replace 'YOUR_API_KEY_HERE' with your OpenWeatherMap API key."
    );
    return;
  }

  showLoading();

  try {
    const [current, forecast] = await Promise.all([
      fetchCurrentWeather(),
      fetchForecast(),
    ]);
    renderCurrentWeather(current);
    renderForecast(forecast);
    revealContent();
  } catch (err) {
    showError(err.message || "An unexpected error occurred while loading weather data.");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  init();
  // Auto-refresh so the dashboard stays current during long-running displays.
  setInterval(init, CONFIG.refreshInterval);
});