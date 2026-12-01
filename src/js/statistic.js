import { dataPlants } from "./main.js";

export const calculPrixTotal = () => {
  return dataPlants.reduce((acc, cur) => acc + cur.price * cur.quantity, 0);
};

export const QuantiteGlobal = () => {
  return dataPlants.length;
};

export const TotalDeReference = () => {
  return dataPlants.reduce((acc, cur) => acc + cur.quantity, 0);
};
