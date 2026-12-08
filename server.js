const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const weatherBox = document.getElementById("weatherBox");
const message = document.getElementById("message");

// Weather conditions
function getWeather(code) {

    const conditions = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Foggy", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Light Rain", "🌧️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Rain Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm", "⛈️"],
        99: ["Thunderstorm", "⛈️"]
    };

    return conditions[code] || ["Unknown", "🌡️"];
}


// Main weather function
async function getWeatherData() {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name!";
        weatherBox.classList.add("hidden");
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";
    message.textContent = "Fetching weather data...";

    try {

        // Get city coordinates
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoUrl);

        if (!geoResponse.ok) {
            throw new Error("Unable to find city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found! Try another city.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // Fetch weather data
        const weatherUrl =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            throw new Error("Weather data unavailable.");
        }

        const data = await weatherResponse.json();

        // Display current weather
        document.getElementById("cityName").textContent =
            `${location.name}, ${location.country}`;

        document.getElementById("temperature").textContent =
            `${Math.round(data.current.temperature_2m)}°C`;

        document.getElementById("humidity").textContent =
            `${data.current.relative_humidity_2m}%`;

        document.getElementById("wind").textContent =
            `${data.current.wind_speed_10m} km/h`;

        const currentCondition = getWeather(
            data.current.weather_code
        );

        document.getElementById("condition").textContent =
            currentCondition[0];

        document.getElementById("weatherIcon").textContent =
            currentCondition[1];

        // Display 5-day forecast
        const forecastContainer = document.getElementById("forecast");

        forecastContainer.innerHTML = "";

        data.daily.time.forEach((date, index) => {

            const condition = getWeather(
                data.daily.weather_code[index]
            );

            const card = document.createElement("div");

            card.className = "forecast-card";

            const day = new Date(date + "T12:00:00")
                .toLocaleDateString("en-US", {
                    weekday: "short"
                });

            card.innerHTML = `
                <h3>${day}</h3>

                <div class="icon">${condition[1]}</div>

                <p>${condition[0]}</p>

                <p>Max: ${Math.round(
                    data.daily.temperature_2m_max[index]
                )}°C</p>

                <p>Min: ${Math.round(
                    data.daily.temperature_2m_min[index]
                )}°C</p>
            `;

            forecastContainer.appendChild(card);

        });

        weatherBox.classList.remove("hidden");
        message.textContent = "";

    }

    catch (error) {

        weatherBox.classList.add("hidden");
        message.textContent = error.message;

    }

    finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }
}


// Search button event
searchBtn.addEventListener("click", getWeatherData);


// Enter key event
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeatherData();
    }

});