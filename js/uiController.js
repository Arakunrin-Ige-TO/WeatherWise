const UIController = {
    // Current temperature unit
    currentUnit: 'celsius',
    
    // Cached weather data for unit conversion
    cachedData: null,

    // DOM Elements cache
    elements: {},

    /**
     * Initialize UI controller and cache DOM elements
     */
    init: function() {
        this.cacheElements();
        this.loadSavedUnit();
    },

    /**
     * Cache frequently accessed DOM elements
     */
    cacheElements: function() {
        this.elements = {
            // Main sections
            appContainer: document.querySelector('.app-container'),
            loading: document.getElementById('loading'),
            errorMessage: document.getElementById('error-message'),
            weatherDisplay: document.getElementById('weather-display'),
            
            // Search
            searchForm: document.getElementById('search-form'),
            cityInput: document.getElementById('city-input'),
            locationBtn: document.getElementById('location-btn'),
            recentSearches: document.getElementById('recent-searches'),
            
            // Error elements
            errorTitle: document.getElementById('error-title'),
            errorText: document.getElementById('error-text'),
            retryBtn: document.getElementById('retry-btn'),
            
            // Current weather
            cityName: document.getElementById('city-name'),
            countryName: document.getElementById('country-name'),
            currentDate: document.getElementById('current-date'),
            weatherIconLarge: document.getElementById('weather-icon-large'),
            tempValue: document.getElementById('temp-value'),
            tempUnit: document.getElementById('temp-unit'),
            celsiusBtn: document.getElementById('celsius-btn'),
            fahrenheitBtn: document.getElementById('fahrenheit-btn'),
            descriptionText: document.getElementById('description-text'),
            feelsLike: document.getElementById('feels-like'),
            
            // Weather details
            humidityValue: document.getElementById('humidity-value'),
            windValue: document.getElementById('wind-value'),
            pressureValue: document.getElementById('pressure-value'),
            visibilityValue: document.getElementById('visibility-value'),
            sunriseValue: document.getElementById('sunrise-value'),
            sunsetValue: document.getElementById('sunset-value'),
            
            // Forecast
            forecastContainer: document.getElementById('forecast-container'),
            hourlyContainer: document.getElementById('hourly-container'),
            
            // Footer
            lastUpdated: document.getElementById('last-updated'),
            
            // Toast
            toast: document.getElementById('toast'),
            toastMessage: document.getElementById('toast-message')
        };
    },

    /**
     * Load saved temperature unit preference
     */
    loadSavedUnit: function() {
        const savedUnit = localStorage.getItem('weatherwise_unit');
        if (savedUnit) {
            this.currentUnit = savedUnit;
        }
    },

    /**
     * Save temperature unit preference
     * @param {string} unit - 'celsius' or 'fahrenheit'
     */
    saveUnit: function(unit) {
        localStorage.setItem('weatherwise_unit', unit);
    },

    /**
     * Shows loading state
     */
    showLoading: function() {
        this.elements.loading.classList.remove('hidden');
        this.elements.errorMessage.classList.add('hidden');
        this.elements.weatherDisplay.classList.add('hidden');
    },

    /**
     * Hides loading state
     */
    hideLoading: function() {
        this.elements.loading.classList.add('hidden');
    },

    /**
     * Shows error message
     * @param {string} title - Error title
     * @param {string} message - Error description
     */
    showError: function(title, message) {
        this.hideLoading();
        this.elements.weatherDisplay.classList.add('hidden');
        this.elements.errorMessage.classList.remove('hidden');
        
        this.elements.errorTitle.textContent = title;
        this.elements.errorText.textContent = message;
    },

    /**
     * Hides error message
     */
    hideError: function() {
        this.elements.errorMessage.classList.add('hidden');
    },

    /**
     * Displays all weather data
     * @param {Object} data - Full weather data object
     */
    displayWeather: function(data) {
        // Cache data for unit conversion
        this.cachedData = data;
        
        this.hideLoading();
        this.hideError();
        this.elements.weatherDisplay.classList.remove('hidden');
        
        // Update background theme
        this.updateBackgroundTheme(data.current.theme);
        
        // Display all sections
        this.displayCurrentWeather(data.current);
        this.displayWeatherDetails(data.current);
        this.displayForecast(data.forecast.daily);
        this.displayHourlyForecast(data.forecast.hourly);
        this.updateLastUpdated(data.fetchedAt);
        
        // Update unit buttons
        this.updateUnitButtons();
    },

    /**
     * Displays current weather information
     * @param {Object} current - Current weather data
     */
    displayCurrentWeather: function(current) {
        // Location info
        this.elements.cityName.textContent = current.city;
        this.elements.countryName.textContent = current.countryName;
        this.elements.currentDate.textContent = Utils.formatDate(current.timestamp, current.timezone);
        
        // Weather icon
        this.elements.weatherIconLarge.textContent = current.weather.emoji;
        
        // Temperature
        const temp = this.currentUnit === 'celsius' 
            ? current.temperature.current 
            : Utils.celsiusToFahrenheit(current.temperature.current);
        
        const feelsLikeTemp = this.currentUnit === 'celsius'
            ? current.temperature.feelsLike
            : Utils.celsiusToFahrenheit(current.temperature.feelsLike);
        
        const unitSymbol = this.currentUnit === 'celsius' ? '°C' : '°F';
        
        this.elements.tempValue.textContent = temp;
        this.elements.tempUnit.textContent = unitSymbol;
        
        // Description
        this.elements.descriptionText.textContent = Utils.capitalizeWords(current.weather.description);
        this.elements.feelsLike.textContent = `Feels like ${feelsLikeTemp}${unitSymbol}`;
    },

    /**
     * Displays weather details cards
     * @param {Object} current - Current weather data
     */
    displayWeatherDetails: function(current) {
        // Humidity
        this.elements.humidityValue.textContent = `${current.details.humidity}%`;
        
        // Wind speed (convert m/s to km/h)
        const windSpeed = Utils.mpsToKmh(current.details.windSpeed);
        this.elements.windValue.textContent = `${windSpeed} km/h`;
        
        // Pressure
        this.elements.pressureValue.textContent = `${current.details.pressure} hPa`;
        
        // Visibility (convert to km)
        const visibility = Utils.metersToKm(current.details.visibility);
        this.elements.visibilityValue.textContent = `${visibility} km`;
        
        // Sunrise & Sunset
        this.elements.sunriseValue.textContent = Utils.formatTime(current.sun.sunrise, current.timezone);
        this.elements.sunsetValue.textContent = Utils.formatTime(current.sun.sunset, current.timezone);
    },

    /**
     * Displays 5-day forecast
     * @param {Array} dailyData - Array of daily forecast data
     */
    displayForecast: function(dailyData) {
        const container = this.elements.forecastContainer;
        container.innerHTML = '';
        
        dailyData.forEach((day, index) => {
            const tempMax = this.currentUnit === 'celsius' 
                ? day.tempMax 
                : Utils.celsiusToFahrenheit(day.tempMax);
            
            const tempMin = this.currentUnit === 'celsius'
                ? day.tempMin
                : Utils.celsiusToFahrenheit(day.tempMin);
            
            const card = document.createElement('div');
            card.className = 'forecast-card';
            card.style.animationDelay = `${index * 100}ms`;
            
            card.innerHTML = `
                <div class="forecast-day">${index === 0 ? 'Today' : day.dayName}</div>
                <div class="forecast-date">${day.date}</div>
                <div class="forecast-icon">${day.weather.emoji}</div>
                <div class="forecast-temp">
                    <span class="forecast-temp-high">${tempMax}°</span>
                    <span class="forecast-temp-low">${tempMin}°</span>
                </div>
                <div class="forecast-description">${day.weather.description}</div>
            `;
            
            container.appendChild(card);
        });
    },

    /**
     * Displays hourly forecast
     * @param {Array} hourlyData - Array of hourly forecast data
     */
    displayHourlyForecast: function(hourlyData) {
        const container = this.elements.hourlyContainer;
        container.innerHTML = '';
        
        hourlyData.forEach((hour, index) => {
            const temp = this.currentUnit === 'celsius'
                ? hour.temperature
                : Utils.celsiusToFahrenheit(hour.temperature);
            
            const unitSymbol = this.currentUnit === 'celsius' ? '°' : '°';
            
            const card = document.createElement('div');
            card.className = `hourly-card ${index === 0 ? 'now' : ''}`;
            
            card.innerHTML = `
                <div class="hourly-time">${index === 0 ? 'Now' : hour.time}</div>
                <div class="hourly-icon">${hour.weather.emoji}</div>
                <div class="hourly-temp">${temp}${unitSymbol}</div>
            `;
            
            container.appendChild(card);
        });
    },

    /**
     * Updates background theme based on weather
     * @param {string} theme - Theme class name
     */
    updateBackgroundTheme: function(theme) {
        const container = this.elements.appContainer;
        
        // Remove existing theme classes
        container.classList.remove('sunny', 'cloudy', 'rainy', 'night');
        
        // Add new theme class
        if (theme) {
            container.classList.add(theme);
        }
    },

    /**
     * Updates unit toggle buttons
     */
    updateUnitButtons: function() {
        if (this.currentUnit === 'celsius') {
            this.elements.celsiusBtn.classList.add('active');
            this.elements.fahrenheitBtn.classList.remove('active');
        } else {
            this.elements.fahrenheitBtn.classList.add('active');
            this.elements.celsiusBtn.classList.remove('active');
        }
    },

    /**
     * Switches temperature unit and updates display
     * @param {string} unit - 'celsius' or 'fahrenheit'
     */
    switchUnit: function(unit) {
        if (unit === this.currentUnit) return;
        
        this.currentUnit = unit;
        this.saveUnit(unit);
        
        // Re-render with cached data
        if (this.cachedData) {
            this.displayCurrentWeather(this.cachedData.current);
            this.displayForecast(this.cachedData.forecast.daily);
            this.displayHourlyForecast(this.cachedData.forecast.hourly);
        }
        
        this.updateUnitButtons();
    },

    /**
     * Updates last updated timestamp
     * @param {string} timestamp - ISO timestamp
     */
    updateLastUpdated: function(timestamp) {
        const date = new Date(timestamp);
        const options = {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        };
        const timeStr = date.toLocaleTimeString('en-US', options);
        this.elements.lastUpdated.textContent = `Last updated: ${timeStr}`;
    },

    /**
     * Displays recent searches
     * @param {Array} searches - Array of recent city names
     */
    displayRecentSearches: function(searches) {
        const container = this.elements.recentSearches;
        container.innerHTML = '';
        
        searches.slice(0, 5).forEach(city => {
            const btn = document.createElement('button');
            btn.className = 'recent-city-btn';
            btn.textContent = city;
            btn.dataset.city = city;
            container.appendChild(btn);
        });
    },

    /**
     * Clears the search input
     */
    clearSearchInput: function() {
        this.elements.cityInput.value = '';
    },

    /**
     * Shows toast notification
     * @param {string} message - Message to display
     * @param {string} type - 'success' or 'error'
     */
    showToast: function(message, type = 'success') {
        const toast = this.elements.toast;
        const toastMessage = this.elements.toastMessage;
        
        toastMessage.textContent = message;
        toast.className = 'toast';
        toast.classList.add(type);
        
        setTimeout(() => toast.classList.add('show'), 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    },

    /**
     * Disables/enables location button during geolocation
     * @param {boolean} disabled - Whether to disable
     */
    setLocationButtonLoading: function(disabled) {
        const btn = this.elements.locationBtn;
        if (disabled) {
            btn.disabled = true;
            btn.textContent = '⏳ Getting location...';
        } else {
            btn.disabled = false;
            btn.textContent = '📍 My Location';
        }
    }
};