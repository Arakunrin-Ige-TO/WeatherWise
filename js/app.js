const App = {
    // Recent searches stored in localStorage
    recentSearches: [],
    
    // Maximum number of recent searches to keep
    MAX_RECENT_SEARCHES: 5,
    
    // Storage key for recent searches
    STORAGE_KEY: 'weatherwise_recent',
    
    // Track last searched city for retry functionality
    lastSearchedCity: '',
    
    // Prevent multiple simultaneous API calls
    isLoading: false,

    /**
     * Initialize the application
     */
    init: function() {
        console.log('WeatherWise initializing...');
        
        // Check API key configuration
        if (!ApiService.isApiKeyConfigured()) {
            this.showApiKeyError();
            return;
        }
        
        // Initialize UI controller
        UIController.init();
        
        // Load recent searches
        this.loadRecentSearches();
        
        // Display recent searches
        UIController.displayRecentSearches(this.recentSearches);
        
        // Bind event listeners
        this.bindEvents();
        
        // Check if there's a default city to load
        this.loadDefaultCity();
        
        console.log('WeatherWise ready!');
    },

    /**
     * Shows error when API key is not configured
     */
    showApiKeyError: function() {
        UIController.showError(
            'API Key Required',
            'Please add your OpenWeatherMap API key in js/apiService.js to use this app. ' +
            'Get a free key at openweathermap.org/api'
        );
    },

    /**
     * Bind all event listeners
     */
    bindEvents: function() {
        // Search form submission
        UIController.elements.searchForm.addEventListener('submit', (e) => {
            this.handleSearch(e);
        });
        
        // Location button
        UIController.elements.locationBtn.addEventListener('click', () => {
            this.handleGeolocation();
        });
        
        // Recent searches (event delegation)
        UIController.elements.recentSearches.addEventListener('click', (e) => {
            if (e.target.classList.contains('recent-city-btn')) {
                this.handleRecentCityClick(e.target.dataset.city);
            }
        });
        
        // Temperature unit toggle
        UIController.elements.celsiusBtn.addEventListener('click', () => {
            UIController.switchUnit('celsius');
        });
        
        UIController.elements.fahrenheitBtn.addEventListener('click', () => {
            UIController.switchUnit('fahrenheit');
        });
        
        // Retry button
        UIController.elements.retryBtn.addEventListener('click', () => {
            this.handleRetry();
        });
        
        // Enter key in input
        UIController.elements.cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                UIController.elements.searchForm.dispatchEvent(new Event('submit'));
            }
        });
    },

    /**
     * Loads default city on startup
     */
    loadDefaultCity: function() {
        // Try to load last searched city from recent searches
        if (this.recentSearches.length > 0) {
            const lastCity = this.recentSearches[0];
            this.fetchWeather(lastCity);
        } else {
            // Load a default city if no recent searches
            this.fetchWeather('London');
        }
    },

    /**
     * Handles search form submission
     * @param {Event} e - Submit event
     */
    handleSearch: function(e) {
        e.preventDefault();
        
        const city = UIController.elements.cityInput.value.trim();
        
        // Validate input
        if (!city) {
            UIController.showToast('Please enter a city name', 'error');
            return;
        }
        
        if (!Utils.isValidCityName(city)) {
            UIController.showToast('Please enter a valid city name', 'error');
            return;
        }
        
        // Fetch weather data
        this.fetchWeather(city);
    },

    /**
     * Handles geolocation button click
     */
    handleGeolocation: async function() {
        // Prevent multiple clicks
        if (this.isLoading) return;
        
        try {
            this.isLoading = true;
            UIController.setLocationButtonLoading(true);
            UIController.showLoading();
            
            // Get user's location
            const coords = await ApiService.getUserLocation();
            
            // Fetch weather by coordinates
            const weatherData = await ApiService.getFullWeatherDataByCoords(coords.lat, coords.lon);
            
            // Update last searched city
            this.lastSearchedCity = weatherData.current.city;
            
            // Display weather
            UIController.displayWeather(weatherData);
            
            // Add to recent searches
            this.addToRecentSearches(weatherData.current.city);
            
            // Clear input
            UIController.clearSearchInput();
            
            UIController.showToast('Location found!', 'success');
            
        } catch (error) {
            console.error('Geolocation error:', error);
            UIController.hideLoading();
            UIController.showToast(error.message, 'error');
        } finally {
            this.isLoading = false;
            UIController.setLocationButtonLoading(false);
        }
    },

    /**
     * Handles click on recent city button
     * @param {string} city - City name
     */
    handleRecentCityClick: function(city) {
        if (city) {
            UIController.elements.cityInput.value = city;
            this.fetchWeather(city);
        }
    },

    /**
     * Handles retry button click
     */
    handleRetry: function() {
        if (this.lastSearchedCity) {
            this.fetchWeather(this.lastSearchedCity);
        } else {
            UIController.hideError();
            UIController.elements.cityInput.focus();
        }
    },

    /**
     * Fetches weather data for a city
     * @param {string} city - City name to fetch weather for
     */
    fetchWeather: async function(city) {
        // Prevent multiple simultaneous requests
        if (this.isLoading) return;
        
        try {
            this.isLoading = true;
            this.lastSearchedCity = city;
            
            // Show loading state
            UIController.showLoading();
            
            // Fetch weather data
            const weatherData = await ApiService.getFullWeatherData(city);
            
            // Display weather data
            UIController.displayWeather(weatherData);
            
            // Add to recent searches
            this.addToRecentSearches(weatherData.current.city);
            
            // Clear search input
            UIController.clearSearchInput();
            
            // Show success toast
            UIController.showToast(`Weather loaded for ${weatherData.current.city}`, 'success');
            
        } catch (error) {
            console.error('Error fetching weather:', error);
            
            // Determine error type and show appropriate message
            let errorTitle = 'Error';
            let errorMessage = error.message;
            
            if (error.message.includes('City not found')) {
                errorTitle = 'City Not Found';
                errorMessage = 'We couldn\'t find that city. Please check the spelling and try again.';
            } else if (error.message.includes('API key')) {
                errorTitle = 'API Error';
                errorMessage = 'There\'s an issue with the API configuration.';
            } else if (error.message.includes('Too many requests')) {
                errorTitle = 'Rate Limited';
                errorMessage = 'Too many requests. Please wait a moment and try again.';
            }
            
            UIController.showError(errorTitle, errorMessage);
            
        } finally {
            this.isLoading = false;
        }
    },

    /**
     * Loads recent searches from localStorage
     */
    loadRecentSearches: function() {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            
            if (stored) {
                this.recentSearches = JSON.parse(stored);
                
                // Ensure it's an array
                if (!Array.isArray(this.recentSearches)) {
                    this.recentSearches = [];
                }
            }
        } catch (error) {
            console.error('Error loading recent searches:', error);
            this.recentSearches = [];
        }
    },

    /**
     * Saves recent searches to localStorage
     */
    saveRecentSearches: function() {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.recentSearches));
        } catch (error) {
            console.error('Error saving recent searches:', error);
        }
    },

    /**
     * Adds a city to recent searches
     * @param {string} city - City name to add
     */
    addToRecentSearches: function(city) {
        if (!city) return;
        
        // Remove if already exists (case insensitive)
        this.recentSearches = this.recentSearches.filter(
            item => item.toLowerCase() !== city.toLowerCase()
        );
        
        // Add to beginning
        this.recentSearches.unshift(city);
        
        // Keep only max allowed
        if (this.recentSearches.length > this.MAX_RECENT_SEARCHES) {
            this.recentSearches = this.recentSearches.slice(0, this.MAX_RECENT_SEARCHES);
        }
        
        // Save to localStorage
        this.saveRecentSearches();
        
        // Update UI
        UIController.displayRecentSearches(this.recentSearches);
    },

    /**
     * Clears all recent searches
     */
    clearRecentSearches: function() {
        this.recentSearches = [];
        this.saveRecentSearches();
        UIController.displayRecentSearches(this.recentSearches);
        UIController.showToast('Recent searches cleared', 'success');
    },

    /**
     * Refreshes weather for the last searched city
     */
    refreshWeather: function() {
        if (this.lastSearchedCity) {
            this.fetchWeather(this.lastSearchedCity);
        }
    }
};

// ==========================================
// INITIALIZE APPLICATION ON DOM LOAD
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// ==========================================
// AUTO-REFRESH WHEN TAB BECOMES VISIBLE
// ==========================================

document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && UIController.cachedData) {
        const fetchedAt = new Date(UIController.cachedData.fetchedAt);
        const now = new Date();
        const diffMinutes = (now - fetchedAt) / (1000 * 60);
        
        // Refresh if data is older than 10 minutes
        if (diffMinutes > 10) {
            App.refreshWeather();
        }
    }
});

// ==========================================
// HANDLE ONLINE/OFFLINE STATUS
// ==========================================

window.addEventListener('online', () => {
    UIController.showToast('You\'re back online!', 'success');
});

window.addEventListener('offline', () => {
    UIController.showToast('You\'re offline. Some features may not work.', 'error');
});