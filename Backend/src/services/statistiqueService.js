const statistiqueRepo = require("../repositories/statistiqueRepository");

// GET /api/statistiques/secteurs
const getStatsByClient = (clientId, dateDebut, dateFin) =>
  statistiqueRepo.getStatsBySecteur(clientId, dateDebut, dateFin);

module.exports = { getStatsByClient };
