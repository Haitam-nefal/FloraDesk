export let dataPlants = [];

import {
  calculPrixTotal,
  QuantiteGlobal,
  TotalDeReference,
} from "./statistic.js";

const affichageMeteo = document.getElementById("affichage-meteo");
const loaderWeather = document.getElementById("loader-weather");
const valueCherche = document.getElementById("recherche-ville");
const btnRechercheVille = document.getElementById("btn-recherche-ville");
const boxsPlants = document.querySelector(".boxs-plants");

const fetchData = async () => {
  const res = await fetch("./../../plants.json");
  const data = await res.json();
  dataPlants = data.plants;
  remplireStatistique(TotalDeReference(), QuantiteGlobal(), calculPrixTotal());
  affichagePlants(dataPlants);
};

fetchData();

const affichagePlants = (plants) => {
  boxsPlants.innerHTML = ``;
  plants.forEach((plant) => {
    const styleCard = plant.quantity <= 5 ? "bg-red-300" : "bg-slate-400";
    boxsPlants.innerHTML += `
    <div class="box ${styleCard} rounded-2xl p-2">

      <div class="w-full h-50">
        <img src="${plant.image}" alt="${plant.name}/${plant.scientificName}" class="w-full h-full object-cover">
      </div>

      <div class="content py-2 px-3">
        <h3>${plant.name}</h3>
        <h3>${plant.scientificName}</h3>
        <h4>Price : ${plant.price} DH</h4>
        <div class="space-x-2">
          <span class="bg-amber-300 rounded-3xl px-1">qty : ${plant.quantity}</span>
          <span class="bg-amber-300 rounded-3xl px-1">${plant.category}</span>
        </div>
        <div class="mt-2">
          <button class="btn-modif bg-green-700 text-white py-1 px-3 cursor-pointer rounded-2xl" data-id="${plant.id}">Modifier</button>
          <button class="btn-sup bg-red-700 text-white py-1 px-3 cursor-pointer rounded-2xl" data-id="${plant.id}">Supprimer</button>
        </div>
      </div>

    </div>
    `;
  });
};

boxsPlants.addEventListener("click", (e) => {
  if (e.target.className.includes("btn-modif")) {
    console.log(e.target.dataset.id);
  }
  if (e.target.className.includes("btn-sup")) {
    console.log(e.target.dataset.id);
  }
});

const getLatitudeAndLongitude = async (villeName) => {
  try {
    loaderWeather.classList.remove("hidden");
    loaderWeather.classList.add("flex");
    affichageMeteo.classList.add("hidden");
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${villeName}`,
    );

    const data = await res.json();
    getWeather(data.results[0]);
  } catch (err) {
    console.log(err);
  }
};

const getWeather = async ({ latitude, longitude, name, country }) => {
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,precipitation,is_day,rain,relative_humidity_2m&timezone=auto`,
    );
    const data = await res.json();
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
    console.log(err);
  }
};

btnRechercheVille.addEventListener("click", () =>
  getLatitudeAndLongitude(valueCherche.value),
);

// REMPLIRE LES STATISTIQUES =>
const remplireStatistique = (
  totalReference,
  quantiteGlobal,
  totalInventaire,
) => {
  document.getElementById("total-reference").innerText = totalReference;
  document.getElementById("quantite-global").innerText = quantiteGlobal;
  document.getElementById("total-inventaire").innerText =
    `${totalInventaire} DH`;
};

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
    `${date.toDateString().split(" ")[0]}, ${date.toISOString().split(":")[0].split("T")[0]}`;
  document.getElementById("weather").innerText = temperature;
  document.getElementById("humiditi").innerText = `${humiditi} %`;
  document.getElementById("wind").innerText = `${wind} KM`;
  document.getElementById("rain").innerText = `${rain} %`;
};
