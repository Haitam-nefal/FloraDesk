export const getData = () => {
  return JSON.parse(localStorage.getItem("data-plants"));
};

export const storeData = (data) => {
  localStorage.setItem("data-plants", JSON.stringify(data));
};
