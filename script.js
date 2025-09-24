const search = document.getElementById("search")
const search_button = document.getElementById("search-button")
const current_temperature = document.getElementById("current-temperature")
const weather_icon = document.getElementById("weather-icon")
const condition = document.getElementById("condition")
const date = document.getElementById("date")
const location_info = document.getElementById("location")
const aqi_co = document.getElementById("aqi-co")
const aqi_co_value = document.getElementById("aqi-co-value")
const aqi_no2 = document.getElementById("aqi-no2")
const aqi_no2_value = document.getElementById("aqi-no2-value")
const aqi_o3 = document.getElementById("aqi-o3")
const aqi_o3_value = document.getElementById("aqi-o3-value")
const aqi_pm25 = document.getElementById("aqi-pm25")
const aqi_pm25_value = document.getElementById("aqi-pm25-value")
const aqi_pm10 = document.getElementById("aqi-pm10")
const aqi_pm10_value = document.getElementById("aqi-pm10-value")
const last_updated_time = document.getElementById("last-updated-time")
const last_updated_date = document.getElementById("last-updated-date")
const local_time = document.getElementById("local-time")
const local_date = document.getElementById("local-date")
const humidity = document.getElementById("humidity")
const pressure = document.getElementById("pressure")
const visibility = document.getElementById("visibility")
const feels_like = document.getElementById("feels-like")
const wind_speed = document.getElementById("wind-speed")
const wind_dir = document.getElementById("wind-dir")
const uv_index = document.getElementById("uv-index")
const gust = document.getElementById("gust")
const current_temperature_2 = document.getElementById("current-temperature_2")
const current_temperature_f = document.getElementById("current-temperature-f")
const feels_like_2 = document.getElementById("feels-like-2")
const feels_like_f = document.getElementById("feels-like-f")
const current_location = document.getElementById("current-location")
const loader = document.getElementById("loader")
const errorContainer = document.getElementById("error-container")

const key = /* Your key here */

document.addEventListener('DOMContentLoaded', 
	async function () {
	let defaultLocation = "New Delhi"; // Default location
	let fetched_data = await fetchdata(defaultLocation);
	updateUI(fetched_data);
});

current_location.addEventListener('click', function () {
	if (navigator.geolocation) {
		navigator.geolocation.getCurrentPosition(
			async function (position) {
				let lat = position.coords.latitude;
				let lon = position.coords.longitude;
				let fetched_data = await fetchdata(`${lat},${lon}`);
				if (fetched_data) {
					updateUI(fetched_data);
				} else {
					showError("Unable to fetch weather data for your location.");
				}
			},
			function (error) {
				showError(`Unable to fetch your location. Make sure location services are enabled on your device.`);
			});
	} else {
		showError("Geolocation is not supported by this browser.");
	}
});

search.addEventListener('keypress', function (event) {
	if (event.key === 'Enter') {
		main();
	}
})



search_button.addEventListener('click', function () {
	main();
})

async function main() {
	let loc = search.value
	if (!loc) {
		showError("Please enter a city name.");
		return;
	}
	let fetched_data = await fetchdata(loc);
	if (fetched_data && !fetched_data.error) {
		updateUI(fetched_data);
		search.value = ""
	} else {
		showError("City not found. Please try again.");
	}
}

async function fetchdata(city) {
	loader.style.display = 'block';
	hideError();
	let url = `https://api.weatherapi.com/v1/current.json?key=${key}&q=${city}&aqi=yes`;
	try {
		const response = await fetch(url);
		const result = await response.json();
		loader.style.display = 'none';
		if (result.error) {
			showError(result.error.message);
			return null;
		}
		return result
	} catch (error) {
		loader.style.display = 'none';
		showError(`Fetch Error: ${error}`);
		return null;
	}
}

let updateUI = (data) => {
	current_temperature.innerText = `${data.current.temp_c}°c`
	condition.innerText = data.current.condition.text
	weather_icon.innerText = getWeatherEmoji(data.current.condition.text)
	date.innerText = new Date(data.location.localtime).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
	location_info.innerText = `${data.location.name}, ${data.location.region}, ${data.location.country}`

	// AQI values
	aqi_co_value.innerText = data.current.air_quality.co.toFixed(2) + ' μg/m³'
	aqi_no2_value.innerText = data.current.air_quality.no2.toFixed(2) + ' μg/m³'
	aqi_o3_value.innerText = data.current.air_quality.o3.toFixed(2) + ' μg/m³'
	aqi_pm25_value.innerText = data.current.air_quality.pm2_5.toFixed(2) + ' μg/m³'
	aqi_pm10_value.innerText = data.current.air_quality.pm10.toFixed(2) + ' μg/m³'

	setAQIColor(aqi_co_value, data.current.air_quality.co, 'co')
	setAQIColor(aqi_no2_value, data.current.air_quality.no2, 'no2')
	setAQIColor(aqi_o3_value, data.current.air_quality.o3, 'o3')
	setAQIColor(aqi_pm25_value, data.current.air_quality.pm2_5, 'pm25')
	setAQIColor(aqi_pm10_value, data.current.air_quality.pm10, 'pm10')

	last_updated_time.innerText = new Date(data.current.last_updated).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
	last_updated_date.innerText = new Date(data.current.last_updated).toLocaleDateString('en-US')
	local_time.innerText = new Date(data.location.localtime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
	local_date.innerText = new Date(data.location.localtime).toLocaleDateString('en-US')

	humidity.innerText = `${data.current.humidity}%`
	pressure.innerText = `${data.current.pressure_mb} mb`
	visibility.innerText = `${data.current.vis_km} km`
	feels_like.innerText = `${data.current.feelslike_c}°c`
	wind_speed.innerText = `${data.current.wind_kph} kph`
	wind_dir.innerText = data.current.wind_dir
	uv_index.innerText = data.current.uv
	gust.innerText = `${data.current.gust_kph} kph`

	current_temperature_2.innerText = `${data.current.temp_c}°C`
	current_temperature_f.innerText = `${data.current.temp_f}°F`
	feels_like_2.innerText = `${data.current.feelslike_c}°C`
	feels_like_f.innerText = `${data.current.feelslike_f}°F`
}

function getWeatherEmoji(conditionText) {
	const map = {
		"Sunny": "☀️",
		"Clear": "🌙",
		"Partly cloudy": "⛅",
		"Cloudy": "☁️",
		"Overcast": "🌥️",
		"Mist": "🌫️",
		"Fog": "🌫️",
		"Freezing fog": "🌫️",
		"Patchy rain possible": "🌦️",
		"Patchy snow possible": "🌨️",
		"Patchy sleet possible": "🌨️",
		"Patchy freezing drizzle possible": "🌧️",
		"Thundery outbreaks possible": "⛈️",
		"Blowing snow": "🌨️",
		"Blizzard": "❄️",
		"Patchy light drizzle": "🌦️",
		"Light drizzle": "🌦️",
		"Freezing drizzle": "🌧️",
		"Heavy freezing drizzle": "🌧️",
		"Patchy light rain": "🌦️",
		"Light rain": "🌦️",
		"Moderate rain": "🌧️",
		"Heavy rain": "🌧️",
		"Light snow": "🌨️",
		"Moderate snow": "🌨️",
		"Heavy snow": "❄️",
		"Ice pellets": "🧊",
		"Rain": "🌧️",
		"Snow": "🌨️",
		"Thunderstorm": "⛈️"
	};
	return map[conditionText] || "☁️";
}

// Set AQI color based on value and pollutant type
function setAQIColor(element, value, type) {
	element.classList.remove('red', 'yellow', 'green');
	let color = 'green';
	// Thresholds
	if (type === 'co') {
		if (value > 9400) color = 'red';
		else if (value > 4400) color = 'yellow';
	} else if (type === 'no2') {
		if (value > 100) color = 'red';
		else if (value > 54) color = 'yellow';
	} else if (type === 'o3') {
		if (value > 137) color = 'red';
		else if (value > 119) color = 'yellow';
	} else if (type === 'pm25') {
		if (value > 35) color = 'red';
		else if (value > 12) color = 'yellow';
	} else if (type === 'pm10') {
		if (value > 154) color = 'red';
		else if (value > 54) color = 'yellow';
	}
	element.classList.add(color);
}

function showError(message) {
	errorContainer.innerText = message;
	errorContainer.style.display = 'block';
}

function hideError() {
	errorContainer.style.display = 'none';
}
