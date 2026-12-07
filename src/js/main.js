import {
  calculPrixTotal,
  QuantiteGlobal,
  TotalDeReference,
} from "./statistic.js";
import { getData, storeData } from "./localStorage.js";
import { validation } from "./validation.js";
import { triePlant } from "./trie.js";
import Swal from "sweetalert2";

export let dataPlants = getData() || [];
export let dataPlantsCopy = [];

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
const messageErrorEmpty = document.getElementById("message-empty-plants");

const fetchData = async () => {
  messageErrorEmpty.classList.add("hidden");
  try {
    const res = await fetch("../../plants.json");
    if (!res.ok) throw new Error("Un Probleme dans le fetch d'api");
    const data = await res.json();
    dataPlants = data.plants;
    dataPlantsCopy = data.plants;
    storeData(dataPlants);
    render();
  } catch (err) {
    document.getElementById("info").innerHTML = `
    <div class="bg-red-500 text-center rounded-2xl py-3 px-5 text-white">
      <h1 class="text-2xl font-bold mb-5">un probleme dans le fetch d'API</h1>
      <span class="text-[20px] font-semibold max-w-[60%] mx-auto">je pense que il ya un probleme dans le fetch d'API, tu ne peux pas gere votre stock !</span>
    </div>
    `;
  }
};

const render = () => {
  affichagePlants(dataPlantsCopy);
  remplireStatistique(TotalDeReference(), QuantiteGlobal(), calculPrixTotal());
};

fetchData();

const affichagePlants = (plants) => {
  boxsPlants.innerHTML = ``;
  messageErrorEmpty.classList.add("hidden");

  if (plants.length == 0) return messageErrorEmpty.classList.remove("hidden");

  plants.forEach((plant) => {
    const styleCard =
      plant.quantity <= 5
        ? `<div class="bg-red-400 absolute top-[4%] right-[5%] rounded-2xl py-1 px-4 animate-bounce"><p class="text-red-900">Stock Critique</p></div>`
        : "";

    boxsPlants.innerHTML += `
    <article class="box bg-gray-400 rounded-2xl p-2 relative">
      ${styleCard}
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
        <div class="mt-2 flex flex-col gap-1">
          <button class="btn-modif bg-green-700 text-white py-1 px-3 cursor-pointer rounded-2xl w-full block" data-id="${plant.id}">Modifier</button>
          <button class="btn-sup bg-red-700 text-white py-1 px-3 cursor-pointer rounded-2xl w-full block" data-id="${plant.id}">Supprimer</button>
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

const createArticle = (data) => {
  const newPlant = { id: Date.now(), ...data };
  dataPlants.push(newPlant);
  dataPlantsCopy = [...dataPlants];
  storeData(dataPlants);
  Swal.fire({
    title: "plante created succesfuly !",
    icon: "success",
  });
  form.reset();
  render();
  closeForm(formPlant);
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
  dataPlants = dataPlants.filter((plant) => plant.id !== id);
  storeData(dataPlants);
  render();
};

const updateArticle = (idArticle) => {
  ShowPopup(formModifier);
  const findPlant = dataPlantsCopy.find((plant) => plant.id == idArticle);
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

  const newDtaPlant = dataPlants.map((plant) => {
    return plant.id == idPlant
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
  dataPlantsCopy = [...newDtaPlant];
  dataPlants = [...newDtaPlant];
  storeData(dataPlants);
  Swal.fire({ title: "Modifier Planet Avec Success ", icon: "success" });
  render();
  closeForm(formModifier);
});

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

// make the popup Show to user =>
const ShowPopup = (form) => {
  document.querySelector("body").classList = "overflow-y-hidden";
  form.classList.remove("hidden");
};

btnCreatePlant.addEventListener("click", () => ShowPopup(form));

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
