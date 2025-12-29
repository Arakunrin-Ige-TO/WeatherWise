const ApiService = {
    API_KEY: '78a47d565ae079abee895c9b84fc2f19',
    
    BASE_URL: 'https://api.openweathermap.org/data/2.5',
    GEO_URL: 'https://api.openweathermap.org/geo/1.0',

    getCurrentWeather: async function(city) {
        try {
            const url = `${this.BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${this.API_KEY}`;
            
            console.log('Fetching current weather for:', city);
            
            const response = await fetch(url);
            
            // Check if response is OK (status 200-299)
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(this.getErrorMessage(response.status, errorData));
            }
            
            const data = await response.json();
            console.log('Current weather data received:', data);
            
            return this.processCurrentWeather(data);
            
        } catch (error) {
            console.error('Error fetching current weather:', error);
            throw error;
        }
    },

    /**
     * Fetches current weather by coordinates
     */
    getCurrentWeatherByCoords: async function(lat, lon) {
        try {
            const url = `${this.BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${this.API_KEY}`;
            
            console.log('Fetching weather for coordinates:', lat, lon);
            
            const response = await fetch(url);
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(this.getErrorMessage(response.status, errorData));
            }
            
            const data = await response.json();
            return this.processCurrentWeather(data);
            
        } catch (error) {
            console.error('Error fetching weather by coordinates:', error);
            throw error;
        }
    },

    /**
     * Fetches 5-day forecast data
     */
    getForecast: async function(city) {
        try {
            const url = `${this.BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${this.API_KEY}`;
            
            console.log('Fetching forecast for:', city);
            
            const response = await fetch(url);
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(this.getErrorMessage(response.status, errorData));
            }
            
            const data = await response.json();
            console.log('Forecast data received:', data);
            
            return this.processForecast(data);
            
        } catch (error) {
            console.error('Error fetching forecast:', error);
            throw error;
        }
    },

    /**
     * Fetches forecast by coordinates
     */
    getForecastByCoords: async function(lat, lon) {
        try {
            const url = `${this.BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${this.API_KEY}`;
            
            const response = await fetch(url);
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(this.getErrorMessage(response.status, errorData));
            }
            
            const data = await response.json();
            return this.processForecast(data);
            
        } catch (error) {
            console.error('Error fetching forecast by coordinates:', error);
            throw error;
        }
    },

    /**
     * Fetches both current weather and forecast data in parallel
     * @param {string} city - City name
     * @returns {Promise<Object>} Combined weather and forecast data
     */
    getFullWeatherData: async function(city) {
        try {
            // Fetch both in parallel for better performance
            const [currentWeather, forecast] = await Promise.all([
                this.getCurrentWeather(city),
                this.getForecast(city)
            ]);
            
            return {
                current: currentWeather,
                forecast: forecast,
                fetchedAt: new Date().toISOString()
            };
            
        } catch (error) {
            throw error;
        }
    },

    /**
     * Fetches full weather data by coordinates
     * @param {number} lat - Latitude
     * @param {number} lon - Longitude
     * @returns {Promise<Object>} Combined weather data
     */
    getFullWeatherDataByCoords: async function(lat, lon) {
        try {
            const [currentWeather, forecast] = await Promise.all([
                this.getCurrentWeatherByCoords(lat, lon),
                this.getForecastByCoords(lat, lon)
            ]);
            
            return {
                current: currentWeather,
                forecast: forecast,
                fetchedAt: new Date().toISOString()
            };
            
        } catch (error) {
            throw error;
        }
    },

    /**
     * Gets user's current location using Geolocation API
     * @returns {Promise<Object>} Coordinates {lat, lon}
     */
    getUserLocation: function() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation is not supported by your browser'));
                return;
            }
            
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        lat: position.coords.latitude,
                        lon: position.coords.longitude
                    });
                },
                (error) => {
                    let message;
                    switch (error.code) {
                        case error.PERMISSION_DENIED:
                            message = 'Location permission denied. Please enable location access.';
                            break;
                        case error.POSITION_UNAVAILABLE:
                            message = 'Location information unavailable.';
                            break;
                        case error.TIMEOUT:
                            message = 'Location request timed out.';
                            break;
                        default:
                            message = 'An unknown error occurred.';
                    }
                    reject(new Error(message));
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000 // Cache location for 5 minutes
                }
            );
        });
    },

    /**
     * Processes raw current weather data from API
     * @param {Object} data - Raw API response
     * @returns {Object} Processed weather data
     */
    processCurrentWeather: function(data) {
        const isNight = Utils.isNight(
            data.dt,
            data.sys.sunrise,
            data.sys.sunset
        );
        
        return {
            city: data.name,
            country: data.sys.country,
            countryName: Utils.getCountryName(data.sys.country),
            coordinates: {
                lat: data.coord.lat,
                lon: data.coord.lon
            },
            temperature: {
                current: Utils.kelvinToCelsius(data.main.temp),
                feelsLike: Utils.kelvinToCelsius(data.main.feels_like),
                min: Utils.kelvinToCelsius(data.main.temp_min),
                max: Utils.kelvinToCelsius(data.main.temp_max)
            },
            weather: {
                id: data.weather[0].id,
                main: data.weather[0].main,
                description: data.weather[0].description,
                icon: data.weather[0].icon,
                emoji: Utils.getWeatherEmoji(data.weather[0].id, isNight)
            },
            details: {
                humidity: data.main.humidity,
                pressure: data.main.pressure,
                visibility: data.visibility,
                windSpeed: data.wind.speed,
                windDeg: data.wind.deg || 0,
                clouds: data.clouds.all
            },
            sun: {
                sunrise: data.sys.sunrise,
                sunset: data.sys.sunset
            },
            timezone: data.timezone,
            timestamp: data.dt,
            isNight: isNight,
            theme: Utils.getWeatherTheme(data.weather[0].id, isNight)
        };
    },

    /**
     * Processes raw forecast data from API
     * @param {Object} data - Raw API response
     * @returns {Object} Processed forecast data
     */
    processForecast: function(data) {
        const timezone = data.city.timezone;
        
        // Process hourly data (next 24 hours = 8 entries at 3-hour intervals)
        const hourlyData = data.list.slice(0, 8).map(item => ({
            timestamp: item.dt,
            temperature: Utils.kelvinToCelsius(item.main.temp),
            weather: {
                id: item.weather[0].id,
                description: item.weather[0].description,
                emoji: Utils.getWeatherEmoji(item.weather[0].id, false)
            },
            time: Utils.formatHour(item.dt, timezone)
        }));
        
        // Process daily data (group by day and get min/max)
        const dailyMap = new Map();
        
        data.list.forEach(item => {
            const date = Utils.formatShortDate(item.dt, timezone);
            const dayName = Utils.getShortDayName(item.dt, timezone);
            
            if (!dailyMap.has(date)) {
                dailyMap.set(date, {
                    date: date,
                    dayName: dayName,
                    timestamp: item.dt,
                    temps: [],
                    weather: item.weather[0]
                });
            }
            
            dailyMap.get(date).temps.push(Utils.kelvinToCelsius(item.main.temp));
        });
        
        // Calculate min/max for each day
        const dailyData = Array.from(dailyMap.values())
            .slice(0, 5) // Get 5 days
            .map(day => ({
                date: day.date,
                dayName: day.dayName,
                timestamp: day.timestamp,
                tempMax: Math.max(...day.temps),
                tempMin: Math.min(...day.temps),
                weather: {
                    id: day.weather.id,
                    description: day.weather.description,
                    emoji: Utils.getWeatherEmoji(day.weather.id, false)
                }
            }));
        
        return {
            city: data.city.name,
            country: data.city.country,
            timezone: timezone,
            hourly: hourlyData,
            daily: dailyData
        };
    },

    /**
     * Gets appropriate error message based on HTTP status
     * @param {number} status - HTTP status code
     * @param {Object} errorData - Error response data
     * @returns {string} User-friendly error message
     */
    getErrorMessage: function(status, errorData) {
        switch (status) {
            case 401:
                return 'Invalid API key. Please check your configuration.';
            case 404:
                return 'City not found. Please check the spelling and try again.';
            case 429:
                return 'Too many requests. Please wait a moment and try again.';
            case 500:
            case 502:
            case 503:
                return 'Weather service is temporarily unavailable. Please try again later.';
            default:
                return errorData.message || 'An unexpected error occurred.';
        }
    },

    /**
     * Validates API key is configured
     * @returns {boolean} True if API key is set
     */
    isApiKeyConfigured: function() {
        return this.API_KEY && 
               this.API_KEY !== 'YOUR_API_KEY_HERE' && 
               this.API_KEY.length > 0;
    }
};