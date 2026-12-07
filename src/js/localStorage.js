export const getData = () => {
  return JSON.parse(localStorage.getItem("data-plants"));
};

export const storeData = (data) => {
  localStorage.setItem("data-plants", JSON.stringify(data));
};

export const setMeteoLocalStorage = (
  ville,
  country,
  temperature,
  humiditi,
  wind,
  rain,
  time,
) => {
  localStorage.setItem(
    "meteo",
    JSON.stringify({
      ville,
      country,
      temperature,
      humiditi,
      wind,
      rain,
      time,
    }),
  );
};

export const getMeteoLocalStorage = () => {
  return JSON.parse(localStorage.getItem("meteo"));
};
