const cityInput = document.querySelector('.city-input');
const searchBtn = document.querySelector('.search-btn');

const weatherInfoSection = document.querySelector('.weather-info')
const notFoundSection = document.querySelector('.notfound')
const searchCitySection = document.querySelector('.search-city')

const countryTxt = document.querySelector('.country-txt')
const tempTxt = document.querySelector('.temp-txt')
const conditionTxt = document.querySelector('.condition-txt')
const humidityValueTxt = document.querySelector('.humidity-value-txt')
const windValueTxt = document.querySelector('.wind-value-txt')
const weatherSummaryImg = document.querySelector('.weather-summary-img')
const currentDatetxt = document.querySelector('.current-date-txt')

const forecastItemsContainer = document.querySelector('.forecast-items-container')



const apiKey = '23282a17bed4fce5e1c49dcbb21674c7'

searchBtn.addEventListener('click', () =>{
    if(cityInput.value.trim() != ''){ 
    updateWeatherInfo(cityInput.value)
    cityInput.value =''
    cityInput.blur()
      }
})

cityInput.addEventListener('keydown', (event) =>{
    if(event.key == 'Enter' &&
        cityInput.value.trim() != ''
    ){
    updateWeatherInfo(cityInput.value)
    cityInput.value =''
    cityInput.blur()
    }
  
})

 async function getFetchData(endpoint, city){
   const apiUrl = `https://api.openweathermap.org/data/2.5/${endpoint}?q=${city}&appid=${apiKey}&units=metric`

   const response = await fetch( apiUrl)

   return response.json()
}

/**
 * Returns the correct weather icon filename based on OpenWeatherMap ID and icon code
 * @param {number} id - OpenWeatherMap weather condition code
 * @param {string} iconCode - OpenWeather icon code ("01d", "01n", etc.)
 * @returns {string} - File name of the icon (e.g., cleard.png, raind.png)
 */
function getWeatherIcon(id, iconCode) {
    // Determine day or night
    const suffix = iconCode.endsWith('n') ? 'n.png' : 'd.png';

    // Thunderstorm
    if (id >= 200 && id <= 232) {
        if (id === 202 || id === 212 || id === 221) return 'thunderstormrain' + suffix; // heavy + rain
        if (id === 230 || id === 231) return 'thundersleet' + suffix; // thunder + sleet
        return 'thunderstorm' + suffix; // normal thunder
    }

    // Drizzle
    if (id >= 300 && id <= 321) return 'drizzle' + suffix;

    // Rain
    if (id >= 500 && id <= 531) return 'rain' + suffix;

    // Snow
    if (id >= 600 && id <= 622) {
        if (id === 611 || id === 612) return 'sleet' + suffix;
        if (id === 622) return 'snowthunder' + suffix;
        return 'snow' + suffix;
    }

    // Atmosphere (fog, mist, tornado)
    if (id >= 701 && id <= 781) {
        if (id === 781) return 'tornado' + suffix;
        if (id === 711 || id === 721 || id === 741) return 'fog' + suffix;
        if (id === 701) return 'mist' + suffix;
        if (id === 751 || id === 762 || id === 771) return 'wind' + suffix;
        return 'atmosphere' + suffix; // generic
    }

    // Clear sky
    if (id === 800) return 'clear' + suffix;

    // Clouds
    if (id >= 801 && id <= 804) {
        if (id === 801 || id === 802) return 'partialcloud' + suffix; // few / scattered
        if (id === 803 || id === 804) return 'cloudy' + suffix;        // broken / overcast
    }

    // Wind codes (905–957)
    if (id >= 905 && id <= 957) return 'wind' + suffix;

    // Default fallback
    return 'weatherc' + suffix;
}


function getCurrentDate(){
    const currentDate = new Date()
    const options = {
        weekday: 'short',
        day: '2-digit',
        month: 'short'
    }
    return currentDate.toLocaleDateString('en-GB',options )
}


async function  updateWeatherInfo(city){
 const weatherData = await getFetchData('weather', city)

 if(weatherData.cod  != '200'){
    showDisplaySection(notFoundSection)
    return
 }
 

   const {
    name: country,
    main: {temp, humidity},
    weather:[{id, main, icon}],
    wind: {speed}
   } = weatherData
   
   countryTxt.textContent = country
   tempTxt.textContent = Math.round(temp) + '°C'
   conditionTxt.textContent = main
   humidityValueTxt.textContent = humidity + '%'
   windValueTxt.textContent = speed + 'M/s'

   currentDatetxt.textContent = getCurrentDate()
   console.log(getCurrentDate())
  weatherSummaryImg.src = `asset/${getWeatherIcon(id, weatherData.weather[0].icon)}`


   await updateForecastsInfo(city)

 showDisplaySection(weatherInfoSection)
}
   
async function updateForecastsInfo(city){
    const forecastsData = await getFetchData('forecast', city)

    const timeTaken = '12:00:00'
    const todayDate = new Date().toISOString().split('T')[0]

    forecastItemsContainer.innerHTML = ''

    forecastsData.list.forEach(forecastWeather =>{
        if(
            forecastWeather.dt_txt.includes(timeTaken) && 
            !forecastWeather.dt_txt.includes(todayDate)
        ){
            updateForecastsItems(forecastWeather)
        }
    })
}



function updateForecastsItems(weatherData){
   console.log(weatherData)
   const {
    dt_txt:date,
    weather: [{ id, icon}],
    main: {temp}
   } = weatherData

   const dateTaken = new Date(date)
   const dateOption = {
    day: '2-digit',
    month: 'short',
   }
     const dateResult =  dateTaken.toLocaleDateString('en-US',dateOption )
   const forecastItem = `
    <div class="forecast-item">
            <h5 class="forecast-item-date regular-txt">${dateResult}</h5>
            <img src="asset/${getWeatherIcon(id, icon)}" width="120px" class="forecast-item-img">
            <h5 class="forecast-item-temp">${Math.round(temp)} °C</h5>
     </div>
   `

   forecastItemsContainer.insertAdjacentHTML('beforeend', forecastItem)
}

function showDisplaySection(section){
   [weatherInfoSection, searchCitySection, notFoundSection].forEach(sec => sec.style.display = 'none');

   section.style.display = 'flex'


}



