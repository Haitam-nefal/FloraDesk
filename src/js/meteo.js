import { setMeteoLocalStorage, getMeteoLocalStorage } from "./localStorage";

const valueCherche = document.getElementById("recherche-ville");
const affichageMeteo = document.getElementById("affichage-meteo");
const loaderWeather = document.getElementById("loader-weather");
const btnRechercheVille = document.getElementById("btn-recherche-ville");
const errorMesageMeteo = document.getElementById("error-mesage-meteo");

const infoMeteo = getMeteoLocalStorage();

// GET : LATITUDE & LONGITUDE =>
const getLatitudeAndLongitude = async (villeName) => {
  try {
    document.getElementById("error-mesage-meteo").classList.add("hidden");
    loaderWeather.classList.remove("hidden");
    loaderWeather.classList.add("flex");
    affichageMeteo.classList.add("hidden");
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${villeName}`,
    );

    const data = await res.json();
    if (!data.results || data.results.length === 0) {
      throw new Error("Ville Introuvable");
    }
    getWeather(data.results[0]);
  } catch (err) {
    AffichageErreur(name, err.message);
  }
};

// GET WEATHER =>
const getWeather = async ({ latitude, longitude, name, country }) => {
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,precipitation,is_day,rain,relative_humidity_2m,weather_code&timezone=auto`,
    );
    if (!res.ok) throw new Error("Erreur dans la fichage de Meteo");
    const data = await res.json();
    console.log("units : ", data);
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
    AffichageErreur(name, err.message);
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

  setMeteoLocalStorage(ville, country, temperature, humiditi, wind, rain, time);

  document.getElementById("ville-country").innerHTML =
    `${ville}, <span class="text-blue-400">${country}</span>`;
  document.getElementById("day-date").innerText =
    `${date.toDateString().split(" ")[0]}, ${date.toISOString().split("T")[0]}`;
  document.getElementById("weather").innerText = temperature;
  document.getElementById("message-consielle").innerText =
    temperature < 13
      ? "réduire l'arrosage extérieur"
      : "surveiller l'hydratation";
  document.getElementById("humiditi").innerText = `${humiditi} %`;
  document.getElementById("wind").innerText = `${wind} KM/H`;
  document.getElementById("rain").innerText = `${rain} mm`;
};

if (infoMeteo !== undefined && infoMeteo !== null) {
  if (Object?.values(infoMeteo).length !== 0) {
    const { ville, country, temperature, humiditi, wind, rain, time } =
      infoMeteo;
    remplireWeather(ville, country, temperature, humiditi, wind, rain, time);
  }
}

btnRechercheVille.addEventListener("click", () =>
  getLatitudeAndLongitude(valueCherche.value),
);

const AffichageErreur = (villeName, messageErrur) => {
  loaderWeather.classList.add("hidden");
  loaderWeather.classList.remove("flex");
  affichageMeteo.classList.add("hidden");
  errorMesageMeteo.classList.remove("hidden");
  errorMesageMeteo.children[0].innerHTML = `${messageErrur} : <b class="text-blue-400">${villeName}</b>`;
};
