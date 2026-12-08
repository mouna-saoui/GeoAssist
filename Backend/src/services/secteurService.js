const secteurRepo = require("../repositories/secteurRepository");

// GET /api/secteurs?active=true
const getSecteurs = (query) => {
  const filters = {};
  if (query.active === "true") filters.isActive = true;
  return secteurRepo.findAll(filters);
};

module.exports = { getSecteurs };
