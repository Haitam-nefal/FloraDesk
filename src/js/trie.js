import { dataPlantsCopy } from "./main";

export const triePlant = (triePar) => {
  switch (triePar) {
    case "n-[A-Z]": {
      return dataPlantsCopy.sort((a, b) => a.name.localeCompare(b.name));
    }
    case "n-[Z-A]": {
      return dataPlantsCopy
        .sort((a, b) => a.name.localeCompare(b.name))
        .reverse();
    }
    case "p-cr": {
      return dataPlantsCopy.sort((a, b) => a.price - b.price);
    }
    case "p-dec": {
      return dataPlantsCopy.sort((a, b) => b.price - a.price);
    }
    case "qty-cr": {
      return dataPlantsCopy.sort((a, b) => a.quantity - b.quantity);
    }
    case "qty-dec": {
      return dataPlantsCopy.sort((a, b) => b.quantity - a.quantity);
    }
  }
};
