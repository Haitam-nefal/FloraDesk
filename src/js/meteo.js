const valueCherche = document.getElementById("recherche-ville");
const affichageMeteo = document.getElementById("affichage-meteo");
const loaderWeather = document.getElementById("loader-weather");
const btnRechercheVille = document.getElementById("btn-recherche-ville");

// GET : LATITUDE & LONGITUDE =>
const getLatitudeAndLongitude = async (villeName) => {
  try {
    document.getElementById("error-mesage-meteo").classList.add("hidden");
    loaderWeather.classList.remove("hidden");
    loaderWeather.classList.add("flex");
    affichageMeteo.classList.add("hidden");
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?nam=${villeName}`,
    );

    const data = await res.json();
    getWeather(data.results[0]);
  } catch (err) {
    loaderWeather.classList.add("hidden");
    loaderWeather.classList.remove("flex");
    affichageMeteo.classList.add("hidden");
    document.getElementById("error-mesage-meteo").classList.remove("hidden");
    document.getElementById("error-mesage-meteo").children[0].innerHTML =
      `There is no ville with this Name : <b class="text-blue-400">${villeName}</b>`;
    // console.log("err from getLatitudeAndLongitude : ", err);
    // console.log("err response from getLatitudeAndLongitude : ", err.response);
  }
};
// GET WEATHER =>
const getWeather = async ({ latitude, longitude, name, country }) => {
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,precipitation,is_day,rain,relative_humidity_2m,weather_code&timezone=auto`,
    );
    const data = await res.json();
    console.log("data : ", data);

    remplireWeather(
      name,
      country,
      data.current.temperature_2m,
      data.current.relative_humidity_2m,
      data.current.wind_speed_10m,
      data.current.rain,
      data.current.time,
    );
  } catch (err) {
    console.log("err from getWeather : ", err);
    console.log("err response from getWeather : ", err);
  }
};

// REMPLIRE WEATHER =>
const remplireWeather = (
  ville,
  country,
  temperature,
  humiditi,
  wind,
  rain,
  time,
) => {
  loaderWeather.classList.add("hidden");
  loaderWeather.classList.remove("flex");
  affichageMeteo.classList.remove("hidden");

  const date = new Date(time);

  document.getElementById("ville-country").innerHTML =
    `${ville}, <span class="text-blue-400">${country}</span>`;
  document.getElementById("day-date").innerText =
    `${date.toDateString().split(" ")[0]}, ${date.toISOString().split("T")[0]}`;
  document.getElementById("weather").innerText = temperature;
  document.getElementById("humiditi").innerText = `${humiditi} %`;
  document.getElementById("wind").innerText = `${wind} KM`;
  document.getElementById("rain").innerText = `${rain} %`;
};

btnRechercheVille.addEventListener("click", () =>
  getLatitudeAndLongitude(valueCherche.value),
);
