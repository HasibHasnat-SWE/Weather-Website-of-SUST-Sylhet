# SUST Sylhet — Weather Dashboard 🌤️

A clean, responsive weather website showing the current sky condition, temperature, relative humidity, and a 5-day forecast for **Shahjalal University of Science and Technology (SUST), Sylhet, Bangladesh**.

Built with plain HTML, CSS, and JavaScript — no build tools, no frameworks.

---

## ✨ Features

- **Current weather** — temperature, sky condition, humidity, wind speed, "feels like", visibility
- **5-day forecast** — daily high/low temperatures with weather icons and condition descriptions
- **Dynamic background** — page gradient shifts based on the current sky condition (clear, clouds, rain, snow, thunderstorm, mist)
- **Auto-refresh** — re-fetches data every 10 minutes
- **Responsive layout** — works on phones, tablets, and desktops
- **Friendly error handling** — clear messages when the API key is missing or invalid

---

## 🚀 Setup

### 1. Get a free OpenWeatherMap API key

1. Sign up at **[openweathermap.org](https://openweathermap.org/api)**
2. Go to **My API keys** in your account dashboard
3. Copy your default key (the free tier allows **60 calls/min** and **1,000,000 calls/month** — more than enough)

> Note: new API keys can take up to ~2 hours to activate after signup.

### 2. Add your API key

Open `script.js` and replace the placeholder:

```js
const CONFIG = {
  apiKey: "YOUR_API_KEY_HERE", // ← paste your key here
  ...
};
```

### 3. Run the site

Just **double-click `index.html`** to open it in your browser. That's it!

> Tip: If you want to serve it from a local web server (recommended for some browsers' CORS rules), run one of these from the project folder:
>
> ```bash
> # Python 3
> python -m http.server 8000
>
> # Node.js (with npx)
> npx serve .
> ```
>
> Then visit `http://localhost:8000`.

---

## 📁 Project Structure

```
.
├── index.html      # Page markup
├── styles.css      # Styling (glass-morphism, gradients, responsive grid)
├── script.js       # API calls + DOM rendering
└── README.md       # You are here
```

---

## 🗺️ Location

Hardcoded to the SUST campus:

- **Latitude:** 24.9170° N
- **Longitude:** 91.8311° E
- **Display name:** Shahjalal University of Science and Technology, Sylhet

To change the location, edit the `lat`, `lon`, and `cityName` fields at the top of `script.js`.

---

## 🔧 Customization

- **Colors / theme:** tweak the CSS variables at the top of `styles.css`
- **Refresh interval:** change `refreshInterval` in `script.js`
- **Units (imperial °F):** append `&units=imperial` to both URL builders in `script.js`

---

## 📝 License

MIT — feel free to use, modify, and share.

Weather data © [OpenWeatherMap](https://openweathermap.org/).