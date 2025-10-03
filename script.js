document.addEventListener('DOMContentLoaded', () => {
    // DOM Caching
    const dom = {
        cityInput: document.querySelector('.city-input'), searchBtn: document.querySelector('.search-btn'), locationBtn: document.querySelector('.location-btn'),
        loadingSpinner: document.querySelector('.loading-spinner'), errorMessage: document.querySelector('.error-message'),
        weatherWrapper: document.querySelector('.weather-content-wrapper'), cityName: document.querySelector('.city-name'),
        currentDate: document.querySelector('.current-date'), weatherIcon: document.querySelector('.weather-icon'),
        weatherTemp: document.querySelector('.weather-temp'), weatherDesc: document.querySelector('.weather-description'),
        feelsLike: document.querySelector('.feels-like'), humidity: document.querySelector('.humidity'),
        windSpeed: document.querySelector('.wind-speed'), sunriseSunset: document.querySelector('.sunrise-sunset'),
        quoteWrapper: document.querySelector('.quote-wrapper'), quoteText: document.querySelector('.quote-text'),
        quoteAuthor: document.querySelector('.quote-author'),
    };

    const API_KEY = 'fdbf6f3e84955baa9069c460ca9de568';
    const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5/weather?';

    // --- DEFINITIVE, CACHE-BUSTING LIVE QUOTE FETCHER USING ZENQUOTES ---

    const PROXY_URL = 'https://api.allorigins.win/get?url=';
    const QUOTE_API_URL = 'https://zenquotes.io/api/random';

    const updateWeatherQuote = async () => {
        let quoteData = null;
        try {
            // THE CRITICAL FIX: Add a unique timestamp to the URL to prevent caching.
            const uniqueQuoteApiUrl = `${QUOTE_API_URL}?t=${new Date().getTime()}`;
            
            // We ask the proxy to fetch the now-unique URL for us.
            const response = await fetch(`${PROXY_URL}${encodeURIComponent(uniqueQuoteApiUrl)}`);
            if (!response.ok) throw new Error('Quote API network response was not ok.');
            
            const data = await response.json();
            const quoteContent = JSON.parse(data.contents);

            if (quoteContent && quoteContent[0]) {
                quoteData = { content: quoteContent[0].q, author: quoteContent[0].a };
            }

        } catch (error) {
            console.error("Failed to fetch live quote:", error);
            // If the live API fails, we have a safe fallback.
        }

        // Fade out, change text, then fade in
        dom.quoteWrapper.style.opacity = 0;
        setTimeout(() => {
            if (quoteData) {
                dom.quoteText.textContent = `"${quoteData.content}"`;
                dom.quoteAuthor.textContent = `- ${quoteData.author}`;
            } else {
                // This is the final fallback if the API is completely down.
                dom.quoteText.textContent = `"Every moment is a fresh beginning."`;
                dom.quoteAuthor.textContent = `- T.S. Eliot`;
            }
            dom.quoteWrapper.style.opacity = 1;
        }, 700);
    };

    // Core Weather Fetching Logic
    const getWeatherData = async (url) => { showLoading(); try { const response = await fetch(url); if (!response.ok) { if (response.status === 401) throw new Error('Invalid API Key.'); if (response.status === 404) throw new Error("City not found. Try 'City, Country Code'."); throw new Error(`HTTP error: ${response.status}`); } const data = await response.json(); updateUI(data); } catch (error) { showError(error.message); } finally { hideLoading(); } };

    // UI Update Functions
    const updateUI = (data) => {
        // Fetch a new live quote every time
        updateWeatherQuote();

        // (The rest of the UI update logic is unchanged)
        const now = Date.now() / 1000;
        const isDay = now > data.sys.sunrise && now < data.sys.sunset;
        const weatherId = data.weather[0].id;
        let startColor, endColor;

        if (weatherId < 300) { [startColor, endColor] = ['#232526', '#414345']; } 
        else if (weatherId < 600) { [startColor, endColor] = [isDay ? '#606c88' : '#373b44', isDay ? '#3f4c6b' : '#283E51']; } 
        else if (weatherId < 700) { [startColor, endColor] = [isDay ? '#D3DDE6' : '#3E5151', isDay ? '#F0F5F9' : '#DECBA4']; } 
        else if (weatherId === 800) { [startColor, endColor] = [isDay ? '#2980B9' : '#0F2027', isDay ? '#6DD5FA' : '#2C5364']; } 
        else { [startColor, endColor] = [isDay ? '#606c88' : '#141E30', isDay ? '#3f4c6b' : '#243B55']; }
        document.documentElement.style.setProperty('--bg-gradient-start', startColor);
        document.documentElement.style.setProperty('--bg-gradient-end', endColor);
        
        dom.cityName.textContent = data.name; dom.currentDate.textContent = new Date(data.dt * 1000).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }); dom.weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`; dom.weatherTemp.innerHTML = `${Math.round(data.main.temp)}<span class="degree-symbol">°c</span>`; dom.weatherDesc.textContent = data.weather[0].description; dom.feelsLike.textContent = `${Math.round(data.main.feels_like)}°`; dom.humidity.textContent = `${data.main.humidity}%`; dom.windSpeed.textContent = `${(data.wind.speed * 3.6).toFixed(1)} km/h`; const sunrise = new Date(data.sys.sunrise * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }); const sunset = new Date(data.sys.sunset * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }); dom.sunriseSunset.textContent = `${sunrise} / ${sunset}`;
        showWeatherContent();
    };

    const showLoading = () => { dom.weatherWrapper.classList.add('hidden'); dom.errorMessage.style.display = 'none'; dom.loadingSpinner.classList.add('active'); }; const hideLoading = () => { dom.loadingSpinner.classList.remove('active'); }; const showError = (message) => { dom.weatherWrapper.classList.add('hidden'); dom.errorMessage.style.display = 'block'; dom.errorMessage.querySelector('p').textContent = message; }; const showWeatherContent = () => { dom.errorMessage.style.display = 'none'; dom.weatherWrapper.classList.remove('hidden'); };
    dom.searchBtn.addEventListener('click', () => { const city = dom.cityInput.value.trim(); if (city) { getWeatherData(`${WEATHER_API_URL}q=${city}&appid=${API_KEY}&units=metric`); dom.cityInput.value = ''; } });
    dom.cityInput.addEventListener('keyup', (e) => { if (e.key === 'Enter') { dom.searchBtn.click(); } });
    dom.locationBtn.addEventListener('click', () => { navigator.geolocation.getCurrentPosition( position => getWeatherData(`${WEATHER_API_URL}lat=${position.coords.latitude}&lon=${position.coords.longitude}&appid=${API_KEY}&units=metric`), error => showError('Please grant location permission.') ); });
    
    getWeatherData(`${WEATHER_API_URL}q=London&appid=${API_KEY}&units=metric`);
});