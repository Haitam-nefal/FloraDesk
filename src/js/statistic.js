import { dataPlants } from "./main.js";

export const calculPrixTotal = () => {
  return dataPlants.reduce(
    (acc, cur) => acc + Number(cur.price) * Number(cur.quantity),
    0,
  );
};

export const QuantiteGlobal = () => {
  return dataPlants.reduce((acc, cur) => acc + Number(cur.quantity), 0);
};

export const TotalDeReference = () => {
  return dataPlants.length;
};
