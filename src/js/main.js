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

  const dataFromLC = getData();
  if (dataFromLC !== null) {
    dataPlants = dataFromLC;
    dataPlantsCopy = [...dataFromLC];
    return render();
  }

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

const affichagePlants = (plants) => {
  boxsPlants.innerHTML = "";
  messageErrorEmpty.classList.add("hidden");

  if (plants.length === 0) return messageErrorEmpty.classList.remove("hidden");

  plants.forEach((plant) => {
    const styleCard =
      plant.quantity <= 5
        ? `<div class="absolute top-3 right-3 z-10 rounded-full bg-red-700 px-3 py-1 text-[11px] font-bold tracking-wide shadow-sm border border-[#000000] animate-bounce text-white">
             Stock Critique
           </div>`
        : "";

    boxsPlants.innerHTML += `
    <article class="box group relative overflow-hidden rounded-2xl border border-(--border-subtle) bg-(--surface-card) p-2.5 text-(--black-color) shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      ${styleCard}

      <div class="relative h-48 w-full overflow-hidden rounded-xl bg-[#0a400c]/10">
        <img
          src="${plant.image}"
          alt="${plant.name} - ${plant.scientificName}"
          class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div> 

      <div class="content px-1.5 pt-3 pb-1">
        <div class="mb-2">
          <h3 class="line-clamp-1 text-lg font-bold tracking-tight text-(--green-color)">
            ${plant.name}
          </h3>
          <p class="line-clamp-1 text-xs italic text-(--black-color)/65">
            ${plant.scientificName}
          </p>
        </div>

        <p class="mb-3 text-base font-extrabold text-(--black-color)">
          ${plant.price} <span class="text-xs font-bold text-(--green-color)">DH</span>
        </p>

        <div class="mb-3.5 flex flex-wrap gap-1.5">
          <span class="rounded-full border border-[#cdb30c]/50 bg-(--surface-pill) px-2.5 py-0.5 text-xs font-semibold text-(--black-color)">
            Qty: <strong class="text-(--green-color)">${plant.quantity}</strong>
          </span>
          <span class="rounded-full border border-[#0a400c]/20 bg-[#0a400c]/10 px-2.5 py-0.5 text-xs font-semibold text-(--green-color)">
            ${plant.category}
          </span>
        </div>

        <div class="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            class="btn-modif flex-1 cursor-pointer rounded-xl bg-(--green-color) px-3 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#072e09] active:scale-[0.99]"
            data-id="${plant.id}"
          >
            Modifier
          </button>
          <button
            type="button"
            class="btn-sup flex-1 cursor-pointer rounded-xl border border-(--black-color)/20 bg-transparent px-3 py-2 text-sm font-semibold text-(--black-color) transition-colors duration-200 hover:bg-[#cdb30c] hover:border-[#cdb30c]"
            data-id="${plant.id}"
          >
            Supprimer
          </button>
        </div>
      </div>
    </article>
    `;
  });
};

const render = () => {
  affichagePlants(dataPlantsCopy);
  remplireStatistique(TotalDeReference(), QuantiteGlobal(), calculPrixTotal());
};

fetchData();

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

// SEARCH =>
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
