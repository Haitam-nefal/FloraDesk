import { dataPlantsCopy } from "./main";

export const triePlant = (triePar) => {
  switch (triePar) {
    case "":
      return dataPlantsCopy;
    case "n-[A-Z]": {
      const res = dataPlantsCopy.sort((a, b) => a.name.localeCompare(b.name));
      return res;
    }
    case "n-[Z-A]": {
      const res = dataPlantsCopy.sort((a, b) => a.name.localeCompare(b.name));
      return res.reverse();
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
