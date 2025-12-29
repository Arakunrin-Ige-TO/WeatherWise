// js/utils.js
const Utils = {
    /**
     * Converts Kelvin to Celsius

     */
    kelvinToCelsius: function(kelvin) {
        return Math.round(kelvin - 273.15);
    },

    /**
     * Converts Kelvin to Fahrenheit
     */
    kelvinToFahrenheit: function(kelvin) {
        return Math.round((kelvin - 273.15) * 9/5 + 32);
    },

    /**
     * Converts Celsius to Fahrenheit
     */
    celsiusToFahrenheit: function(celsius) {
        return Math.round(celsius * 9/5 + 32);
    },

    /**
     * Converts Fahrenheit to Celsius
     */
    fahrenheitToCelsius: function(fahrenheit) {
        return Math.round((fahrenheit - 32) * 5/9);
    },

    /**
     * Converts meters per second to kilometers per hour
     */
    mpsToKmh: function(mps) {
        return Math.round(mps * 3.6);
    },

    /**
     * Converts meters per second to miles per hour
     */
    mpsToMph: function(mps) {
        return Math.round(mps * 2.237);
    },

    /**
     * Converts meters to kilometers
     */
    metersToKm: function(meters) {
        return (meters / 1000).toFixed(1);
    },

    /**
     * Formats Unix timestamp to readable time
     * @param {number} timestamp - Unix timestamp in seconds
     * @param {number} timezoneOffset - Timezone offset in seconds
     * @returns {string} Formatted time (e.g., "3:45 PM")
     */
    formatTime: function(timestamp, timezoneOffset = 0) {
        // Create date with timezone offset
        const date = new Date((timestamp + timezoneOffset) * 1000);
        
        // Get UTC hours and minutes
        const hours = date.getUTCHours();
        const minutes = date.getUTCMinutes();
        
        // Convert to 12-hour format
        const period = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;
        const displayMinutes = minutes.toString().padStart(2, '0');
        
        return `${displayHours}:${displayMinutes} ${period}`;
    },

    /**
     * Formats Unix timestamp to hour only
     * @param {number} timestamp - Unix timestamp in seconds
     * @param {number} timezoneOffset - Timezone offset in seconds
     * @returns {string} Formatted hour (e.g., "3 PM")
     */
    formatHour: function(timestamp, timezoneOffset = 0) {
        const date = new Date((timestamp + timezoneOffset) * 1000);
        const hours = date.getUTCHours();
        const period = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;
        
        return `${displayHours} ${period}`;
    },

    /**
     * Formats Unix timestamp to full date
     * @param {number} timestamp - Unix timestamp in seconds
     * @param {number} timezoneOffset - Timezone offset in seconds
     * @returns {string} Formatted date (e.g., "Monday, Jan 15, 2024")
     */
    formatDate: function(timestamp, timezoneOffset = 0) {
        const date = new Date((timestamp + timezoneOffset) * 1000);
        
        const options = {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        };
        
        // Create a new date adjusting for UTC
        const adjustedDate = new Date(date.getTime() + date.getTimezoneOffset() * 60000);
        
        return adjustedDate.toLocaleDateString('en-US', options);
    },

    /**
     * Gets day name from Unix timestamp
     * @param {number} timestamp - Unix timestamp in seconds
     * @param {number} timezoneOffset - Timezone offset in seconds
     * @returns {string} Day name (e.g., "Monday")
     */
    getDayName: function(timestamp, timezoneOffset = 0) {
        const date = new Date((timestamp + timezoneOffset) * 1000);
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        return days[date.getUTCDay()];
    },

    /**
     * Gets short day name from Unix timestamp
     * @param {number} timestamp - Unix timestamp in seconds
     * @param {number} timezoneOffset - Timezone offset in seconds
     * @returns {string} Short day name (e.g., "Mon")
     */
    getShortDayName: function(timestamp, timezoneOffset = 0) {
        const date = new Date((timestamp + timezoneOffset) * 1000);
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return days[date.getUTCDay()];
    },

    /**
     * Formats short date (e.g., "Jan 15")
     * @param {number} timestamp - Unix timestamp in seconds
     * @param {number} timezoneOffset - Timezone offset in seconds
     * @returns {string} Short date
     */
    formatShortDate: function(timestamp, timezoneOffset = 0) {
        const date = new Date((timestamp + timezoneOffset) * 1000);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${months[date.getUTCMonth()]} ${date.getUTCDate()}`;
    },

    /**
     * Gets weather emoji based on weather condition code
     * OpenWeatherMap condition codes: https://openweathermap.org/weather-conditions
     * @param {number} code - Weather condition code
     * @param {boolean} isNight - Whether it's nighttime
     * @returns {string} Weather emoji
     */
    getWeatherEmoji: function(code, isNight = false) {
        // Thunderstorm (2xx)
        if (code >= 200 && code < 300) {
            return '⛈️';
        }
        // Drizzle (3xx)
        if (code >= 300 && code < 400) {
            return '🌧️';
        }
        // Rain (5xx)
        if (code >= 500 && code < 600) {
            if (code === 511) return '🌨️'; // Freezing rain
            if (code >= 520) return '🌧️'; // Shower rain
            return '🌧️';
        }
        // Snow (6xx)
        if (code >= 600 && code < 700) {
            return '❄️';
        }
        // Atmosphere (7xx) - fog, mist, etc.
        if (code >= 700 && code < 800) {
            return '🌫️';
        }
        // Clear (800)
        if (code === 800) {
            return isNight ? '🌙' : '☀️';
        }
        // Clouds (80x)
        if (code === 801) {
            return isNight ? '☁️' : '🌤️';
        }
        if (code === 802) {
            return '⛅';
        }
        if (code >= 803) {
            return '☁️';
        }
        
        // Default
        return '🌡️';
    },

    /**
     * Determines if it's currently night based on sunrise/sunset
     * @param {number} currentTime - Current Unix timestamp
     * @param {number} sunrise - Sunrise Unix timestamp
     * @param {number} sunset - Sunset Unix timestamp
     * @returns {boolean} True if nighttime
     */
    isNight: function(currentTime, sunrise, sunset) {
        return currentTime < sunrise || currentTime > sunset;
    },

    /**
     * Gets background theme based on weather condition
     * @param {number} code - Weather condition code
     * @param {boolean} isNight - Whether it's nighttime
     * @returns {string} CSS class name for background
     */
    getWeatherTheme: function(code, isNight = false) {
        if (isNight) {
            return 'night';
        }
        
        // Clear sky
        if (code === 800) {
            return 'sunny';
        }
        
        // Cloudy
        if (code > 800 && code < 900) {
            return 'cloudy';
        }
        
        // Rain, drizzle, thunderstorm
        if ((code >= 200 && code < 400) || (code >= 500 && code < 600)) {
            return 'rainy';
        }
        
        // Snow
        if (code >= 600 && code < 700) {
            return 'cloudy';
        }
        
        return 'sunny';
    },

    /**
     * Capitalizes first letter of each word
     * @param {string} str - String to capitalize
     * @returns {string} Capitalized string
     */
    capitalizeWords: function(str) {
        return str
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    },

    /**
     * Gets country name from country code
     * @param {string} code - ISO 3166-1 alpha-2 country code
     * @returns {string} Country name or code if not found
     */
    getCountryName: function(code) {
        const countries = {
            'US': 'United States',
            'GB': 'United Kingdom',
            'CA': 'Canada',
            'AU': 'Australia',
            'DE': 'Germany',
            'FR': 'France',
            'IT': 'Italy',
            'ES': 'Spain',
            'JP': 'Japan',
            'CN': 'China',
            'IN': 'India',
            'BR': 'Brazil',
            'MX': 'Mexico',
            'RU': 'Russia',
            'NG': 'Nigeria',
            'ZA': 'South Africa',
            'EG': 'Egypt',
            'KE': 'Kenya',
            'GH': 'Ghana',
            'NL': 'Netherlands',
            'SE': 'Sweden',
            'NO': 'Norway',
            'DK': 'Denmark',
            'FI': 'Finland',
            'PL': 'Poland',
            'AT': 'Austria',
            'CH': 'Switzerland',
            'BE': 'Belgium',
            'PT': 'Portugal',
            'GR': 'Greece',
            'TR': 'Turkey',
            'KR': 'South Korea',
            'TH': 'Thailand',
            'SG': 'Singapore',
            'MY': 'Malaysia',
            'ID': 'Indonesia',
            'PH': 'Philippines',
            'VN': 'Vietnam',
            'NZ': 'New Zealand',
            'AE': 'United Arab Emirates',
            'SA': 'Saudi Arabia',
            'IL': 'Israel',
            'AR': 'Argentina',
            'CL': 'Chile',
            'CO': 'Colombia',
            'PE': 'Peru'
        };
        
        return countries[code] || code;
    },

    /**
     * Debounce function to limit API calls
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in milliseconds
     * @returns {Function} Debounced function
     */
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Validates city name input
     * @param {string} city - City name to validate
     * @returns {boolean} True if valid
     */
    isValidCityName: function(city) {
        // Check if not empty and contains only letters, spaces, hyphens, and apostrophes
        const regex = /^[a-zA-ZÀ-ÿ\s'-]+$/;
        return city.trim().length > 0 && regex.test(city.trim());
    }
};