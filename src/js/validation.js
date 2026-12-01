export const validation = ({
  name,
  scientificName,
  category,
  exposition,
  watering,
  quantity,
  price,
}) => {
  let errs = {};
  const errName = validationName(name.value);
  if (errName) errs.name = { message: errName };
  const errSientifiqueName = validationScientificName(scientificName.value);
  if (errSientifiqueName) errs.scientificName = { message: errSientifiqueName };
  const errCategory = validationCategory(category.value);
  if (errCategory) errs.category = { message: errCategory };
  const errExposition = validationExposition(exposition.value);
  if (errExposition) errs.exposition = { message: errExposition };
  const errWatering = validationWatering(watering.value);
  if (errWatering) errs.watering = { message: errWatering };
  const errQuantity = validationQuantity(quantity.value);
  if (errQuantity) errs.quantity = { message: errQuantity };
  const errPrice = validationPrice(price.value);
  if (errPrice) errs.price = { message: errPrice };
  return errs;
};

const validationName = (name) => {
  if (!name) return "name is required !";
};
const validationScientificName = (scientificName) => {
  if (!scientificName) return "scientific is required !";
};
const validationCategory = (category) => {
  //   const categories = [
  //     "Aromatique",
  //     "Plante d'intérieur",
  //     "Arbre fruitier",
  //     "Succulente",
  //     "Plante ornementale",
  //   ];
  if (!category) return "category is required !";
};
const validationExposition = (exposition) => {
  if (!exposition) return "Exposition is required !";
};
const validationWatering = (watering) => {
  if (!watering) return "Watering is required !";
};
const validationQuantity = (quantity) => {
  if (!quantity) return "Quantity is required !";
  if (!/^\d+/.test(quantity)) return "Quantity must be an integer";
};
const validationPrice = (price) => {
    if (!price) return "Price is required !";
    if (!/^\d+/.test(price)) return "Price must be an integer";
};
