export let dataPlants = [];
export let dataPlantsCopy = [];

import {
  calculPrixTotal,
  QuantiteGlobal,
  TotalDeReference,
} from "./statistic.js";
import { validation } from "./validation.js";
import { triePlant } from "./trie.js";
import Swal from "sweetalert2";

const affichageMeteo = document.getElementById("affichage-meteo");
const loaderWeather = document.getElementById("loader-weather");
const valueCherche = document.getElementById("recherche-ville");
const btnRechercheVille = document.getElementById("btn-recherche-ville");
const boxsPlants = document.querySelector(".boxs-plants");
const btnCreatePlant = document.getElementById("btn-create-plant");
const formPlant = document.getElementById("form-plant");
const btnFormulaire = document.getElementById("btn-formulaire");
const btnFormulaireModifier = document.getElementById(
  "btn-formulaire-modifier",
);
const cancelFormulaire = document.getElementById("cancel-formulaire");
const cancelFormulaireModifier = document.getElementById(
  "cancel-formulaire-modifier",
);
const form = document.forms["form-plant"];
const formModifier = document.forms["form-plant-modifier"];
const searchInput = document.getElementById("search-input");
const searchCategory = document.getElementById("search-category");
const trie = document.getElementById("trie");

const fetchData = async () => {
  const res = await fetch("./../../plants.json");
  const data = await res.json();
  dataPlants = data.plants;
  dataPlantsCopy = data.plants;
  render();
};

const render = () => {
  affichagePlants(dataPlantsCopy);
  remplireStatistique(TotalDeReference(), QuantiteGlobal(), calculPrixTotal());
};

fetchData();

const affichagePlants = (plants) => {
  boxsPlants.innerHTML = ``;
  document.getElementById("message-empty-plants").classList.add("hidden");
  console.log(plants.length == 0);

  if (plants.length == 0) {
    return document
      .getElementById("message-empty-plants")
      .classList.remove("hidden");
  }
  plants.forEach((plant) => {
    const styleCard = plant.quantity <= 5 ? "bg-red-300" : "bg-slate-400";
    boxsPlants.innerHTML += `
    <article class="box ${styleCard} rounded-2xl p-2">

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

    </article>
    `;
  });
};

boxsPlants.addEventListener("click", (e) => {
  if (e.target.className.includes("btn-modif")) {
    updateArticle(e.target.dataset.id);
  }
  if (e.target.className.includes("btn-sup")) {
    deleteArticle(e.target.dataset.id);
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
    `${date.toDateString().split(" ")[0]}, ${date.toISOString().split(":")[0].split("T")[0]}`;
  document.getElementById("weather").innerText = temperature;
  document.getElementById("humiditi").innerText = `${humiditi} %`;
  document.getElementById("wind").innerText = `${wind} KM`;
  document.getElementById("rain").innerText = `${rain} %`;
};

// Scroll to top and make the popup Show to user =>
const ScrollToTopAndPopupShow = (form) => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  document.querySelector("body").classList = "overflow-y-hidden";
  form.classList.remove("hidden");
};

btnCreatePlant.addEventListener("click", () => ScrollToTopAndPopupShow(form));

btnFormulaire.addEventListener("click", (e) => {
  e.preventDefault();
  const errs = validation(form);
  resetFomrValidation(form);
  if (Object.keys(errs).length != 0) {
    Object.keys(errs).forEach((ele) => {
      form[ele].nextElementSibling.innerText = errs[ele].message;
    });
    return;
  }

  const {
    name,
    scientificName,
    category,
    exposition,
    watering,
    quantity,
    price,
  } = form;
  createArticle({
    name: name.value,
    scientificName: scientificName.value,
    category: category.value,
    exposition: exposition.value,
    watering: watering.value,
    quantity: quantity.value,
    price: price.value,
  });
});

btnFormulaireModifier.addEventListener("click", (e) => {
  e.preventDefault();
  const errs = validation(formModifier);
  resetFomrValidation(formModifier);
  if (Object.keys(errs).length != 0) {
    Object.keys(errs).forEach((ele) => {
      formModifier[ele].nextElementSibling.innerText = errs[ele].message;
    });
    return;
  }
  const idPlant = formModifier.getAttribute("data-id");
  const {
    name,
    scientificName,
    category,
    exposition,
    watering,
    quantity,
    price,
    image,
  } = formModifier;
  dataPlantsCopy = dataPlantsCopy.map((plant) => {
    return plant.id === idPlant
      ? {
          id: idPlant,
          name: name.value,
          scientificName: scientificName.value,
          category: category.value,
          exposition: exposition.value,
          watering: watering.value,
          quantity: quantity.value,
          price: price.value,
          image: image.value,
        }
      : plant;
  });
  Swal.fire({ title: "Modifier Planet Avec Success ", icon: "success" });
  render();
  closeForm(formModifier);
});

const createArticle = (data) => {
  dataPlants.push({ id: Date.now(), ...data });
  Swal.fire({
    title: "plante created succesfuly !",
    icon: "success",
  });
  form.reset();
  render();
  closeForm();
};

const deleteArticle = async (id) => {
  const res = await Swal.fire({
    title: "Are You sure !",
    icon: "question",
    showCancelButton: true,
    showConfirmButton: true,
  });
  if (!res.isConfirmed) return;
  const isExists = dataPlants.find((plant) => plant.id == id);
  if (!isExists)
    return Swal.fire({
      title: "this id is not defined !",
      icon: "error",
    });
  dataPlantsCopy = dataPlantsCopy.filter((plant) => plant.id !== id);
  render();
};

const updateArticle = (idArticle) => {
  ScrollToTopAndPopupShow(formModifier);
  const findPlant = dataPlantsCopy.find((plant) => plant.id === idArticle);
  if (!findPlant) return closeForm();
  formModifier.setAttribute("data-id", idArticle);
  remplireForm(findPlant);
};

const remplireForm = (plant) => {
  const {
    name,
    scientificName,
    category,
    exposition,
    watering,
    quantity,
    price,
    image,
  } = formModifier;
  name.value = plant.name;
  scientificName.value = plant.scientificName;
  category.value = plant.category;
  exposition.value = plant.exposition;
  watering.value = plant.watering;
  quantity.value = plant.quantity;
  price.value = plant.price;
  image.value = plant.image;
};

cancelFormulaire.addEventListener("click", (e) => {
  e.preventDefault();
  cancle(form);
});

cancelFormulaireModifier.addEventListener("click", (e) => {
  e.preventDefault();
  cancle(formModifier);
});

const cancle = (form) => {
  resetFomrValidation(form);
  document.querySelector("body").classList.remove("overflow-y-hidden");
  form.classList.add("hidden");
};

const resetFomrValidation = (form) => {
  Object.values(form.querySelectorAll("input, select")).forEach((ele) => {
    ele.nextElementSibling.innerText = "";
  });
};

const closeForm = (form) => {
  resetFomrValidation(form);
  document.querySelector("body").classList.remove("overflow-y-hidden");
  form.classList.add("hidden");
};

// CHERCHE PAR INPUT SEARCH & CATEGORY
const searchePlant = () => {
  const inputValue = searchInput.value.toLowerCase();
  const categoryValue = searchCategory.value;

  dataPlantsCopy = dataPlants.filter((plant) => {
    const filterSearch = plant.name.toLowerCase().includes(inputValue);
    const filterCategory =
      categoryValue === "all" || categoryValue === plant.category;
    return filterSearch && filterCategory;
  });
  affichagePlants(dataPlantsCopy);
};

searchInput.addEventListener("input", searchePlant);
searchCategory.addEventListener("change", searchePlant);

trie.addEventListener("change", (e) => {
  affichagePlants(triePlant(e.target.value));
});
