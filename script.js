const userTab = document.querySelector("[data-userWeather]");
const searchTab = document.querySelector("[data-searchWeather]");

const grantAccessContainer = document.querySelector(".grant-location-container");
const searchForm = document.querySelector("[data-searchForm]");
const loadingScreen = document.querySelector(".loading-container");
const userInfoContainer = document.querySelector(".user-info-container");
const notFound = document.querySelector(".not-found");
const errorText = document.querySelector(".error-text");


let currentTab = userTab;
const API_KEY = "168771779c71f3d64106d8a88376808a";

currentTab.classList.add("current-tab");
getFromSessionStorage();

function switchTab(clickedTab) {
    if (currentTab !== clickedTab) {
        currentTab.classList.remove("current-tab");
        currentTab = clickedTab;
        currentTab.classList.add("current-tab");

        if (clickedTab === searchTab) {
            userInfoContainer.classList.remove("active");
            grantAccessContainer.classList.remove("active");
            searchForm.classList.add("active");
        } else {
            searchForm.classList.remove("active");
            userInfoContainer.classList.remove("active");
            getFromSessionStorage();
        }
    }
}

userTab.addEventListener("click", () => switchTab(userTab));
searchTab.addEventListener("click", () => switchTab(searchTab));

function getFromSessionStorage() {
    const localCoordinates = sessionStorage.getItem("user-coordinates");

    if (!localCoordinates) {
        grantAccessContainer.classList.add("active");
    } else {
        const coordinates = JSON.parse(localCoordinates);
        fetchUserWeatherInfo(coordinates);
    }
}

async function fetchUserWeatherInfo(coordinates) {
    const { lat, lon } = coordinates;

    grantAccessContainer.classList.remove("active");
    loadingScreen.classList.add("active");
    notFound.classList.remove("active");

    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );

        const data = await response.json();
        loadingScreen.classList.remove("active");

        if (data.cod != 200) return;

        userInfoContainer.classList.add("active");
        renderWeatherInfo(data);
    } catch {
        loadingScreen.classList.remove("active");
    }
}

function renderWeatherInfo(weatherInfo) {
    document.querySelector("[data-cityName]").innerText = weatherInfo.name;

    document.querySelector("[data-countryIcon]").src =
        `https://flagcdn.com/144x108/${weatherInfo.sys.country.toLowerCase()}.png`;

    document.querySelector("[data-weatherDesc]").innerText =
        weatherInfo.weather[0].description;

    document.querySelector("[data-weatherIcon]").src =
        `https://openweathermap.org/img/w/${weatherInfo.weather[0].icon}.png`;

    document.querySelector("[data-temp]").innerText =
        `${weatherInfo.main.temp.toFixed(2)} °C`;

    document.querySelector("[data-windspeed]").innerText =
        `${weatherInfo.wind.speed.toFixed(2)} m/s`;

    document.querySelector("[data-humidity]").innerText =
        `${weatherInfo.main.humidity} %`;

    document.querySelector("[data-cloudiness]").innerText =
        `${weatherInfo.clouds.all} %`;
}

const grantAccessButton = document.querySelector("[data-grantAccess]");
grantAccessButton.addEventListener("click", getLocation);

function getLocation() {
    navigator.geolocation.getCurrentPosition(showPosition);
}

function showPosition(position) {
    const userCoordinates = {
        lat: position.coords.latitude,
        lon: position.coords.longitude
    };

    sessionStorage.setItem("user-coordinates", JSON.stringify(userCoordinates));
    fetchUserWeatherInfo(userCoordinates);
}

const searchInput = document.querySelector("[data-searchInput]");

searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (searchInput.value === "") return;
    fetchSearchWeatherInfo(searchInput.value);
});


async function fetchSearchWeatherInfo(city) {
    loadingScreen.classList.add("active");
    userInfoContainer.classList.remove("active");
    grantAccessContainer.classList.remove("active");
    notFound.classList.remove("active");

    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
        );

        const data = await response.json();
        loadingScreen.classList.remove("active");

        if (data.cod != 200) {
            notFound.classList.add("active");
            errorText.innerText = data.message;
            return;
        }

        userInfoContainer.classList.add("active");
        renderWeatherInfo(data);
    }
    catch (error) {
        loadingScreen.classList.remove("active");
        notFound.classList.add("active");
        errorText.innerText = "Something went wrong!";
    }
}