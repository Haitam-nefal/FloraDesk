export let dataPlants = [];

import {
  calculPrixTotal,
  QuantiteGlobal,
  TotalDeReference,
} from "./statistic.js";

const fetchData = async () => {
  const res = await fetch("./../../plants.json");
  const data = await res.json();
  dataPlants = data.plants;
  //   console.log(data.plants);
  remplireStatistique(
    TotalDeReference().size,
    QuantiteGlobal(),
    calculPrixTotal(),
  );
  // console.log("calcul total : ", calculPrixTotal(), " DH");
  // console.log("QuantiteGlobal : ", QuantiteGlobal());
  // console.log("TotalDeReference : ", TotalDeReference().size);
};

fetchData();

const getLatitudeAndLongitude = async () => {
  const res = await fetch(
    "https://geocoding-api.open-meteo.com/v1/search?name=Youssoufia",
  );
  const data = await res.json();
  console.log(data);
  //   console.log(data.results);
  //   console.log(data.results[0].latitude);
  //   console.log(data.results[0].longitude);
  //   getWeather(data.results[0].latitude, data.results[0].longitude);
};

const getWeather = async (lat, lon) => {
  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,precipitation,is_day,rain,relative_humidity_2m&timezone=auto`,
  );
  const data = await res.json();

  //   console.log(`is day : ${data.current.is_day === 1 ? "day" : "night"}`);

  //   console.log(
  //     `interval : ${data.current.interval} : ${data.current_units.interval}`,
  //   );

  //   console.log(`Rain : ${data.current.rain} : ${data.current_units.rain}`);

  //   console.log(
  //     `relative_humidity : ${data.current.relative_humidity_2m} : ${data.current_units.relative_humidity_2m}`,
  //   );

  //   console.log(
  //     `precipitation : ${data.current.precipitation} : ${data.current_units.precipitation}`,
  //   );
  //   console.log(
  //     `temperature_2m : ${data.current.temperature_2m} : ${data.current_units.temperature_2m}`,
  //   );
  //   console.log(`time : ${data.current.time} : ${data.current_units.time}`);
  //   console.log(
  //     `wind_speed_10m : ${data.current.wind_speed_10m} : ${data.current_units.wind_speed_10m}`,
  //   );
};

getLatitudeAndLongitude();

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
