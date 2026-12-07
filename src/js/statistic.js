import { dataPlantsCopy } from "./main.js";

export const calculPrixTotal = () => {
  return dataPlantsCopy.reduce(
    (acc, cur) => acc + Number(cur.price) * Number(cur.quantity),
    0,
  );
};

export const QuantiteGlobal = () => {
  return dataPlantsCopy.reduce((acc, cur) => acc + Number(cur.quantity), 0);
};

export const TotalDeReference = () => {
  return dataPlantsCopy.filter((plant) => plant.quantity > 0).length;
};
