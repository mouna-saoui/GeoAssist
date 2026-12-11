const siteRepo = require("../repositories/siteRepository");
const secteurRepo = require("../repositories/secteurRepository");

// GET /api/sites
const getSites = (clientId) => siteRepo.findByClient(clientId);

// POST /api/sites
const createSite = async (clientId, body) => {
  const { name, address, secteurId, location } = body;

  if (!name || !address || !secteurId || !location) {
    const err = new Error("name, address, secteurId et location sont requis");
    err.status = 400;
    throw err;
  }

  // Valider le format GeoJSON
  validateGeoPoint(location);

  // Le secteur doit exister et être actif
  const secteur = await secteurRepo.findById(secteurId);
  if (!secteur) {
    const err = new Error("Secteur introuvable");
    err.status = 404;
    throw err;
  }
  if (!secteur.isActive) {
    const err = new Error("Seuls les secteurs actifs peuvent être utilisés");
    err.status = 400;
    throw err;
  }

  return siteRepo.create({ name, address, client: clientId, secteur: secteurId, location });
};

// PATCH /api/sites/:id
const updateSite = async (clientId, siteId, body) => {
  const site = await siteRepo.findByIdAndClient(siteId, clientId);
  if (!site) {
    const err = new Error("Site introuvable ou non autorisé");
    err.status = 404;
    throw err;
  }

  const { name, address, secteurId, location } = body;

  // Point et secteur figés dès le premier signalement
  const locked = await siteRepo.hasInterventions(siteId);
  if (locked && (secteurId || location)) {
    const err = new Error(
      "Le secteur et la position sont figés après le premier signalement"
    );
    err.status = 400;
    throw err;
  }

  const updateData = {};
  if (name) updateData.name = name;
  if (address) updateData.address = address;

  // Modifications autorisées uniquement si pas encore de signalement
  if (!locked) {
    if (location) {
      validateGeoPoint(location);
      updateData.location = location;
    }
    if (secteurId) {
      const secteur = await secteurRepo.findById(secteurId);
      if (!secteur) {
        const err = new Error("Secteur introuvable");
        err.status = 404;
        throw err;
      }
      if (!secteur.isActive) {
        const err = new Error("Seuls les secteurs actifs peuvent être utilisés");
        err.status = 400;
        throw err;
      }
      updateData.secteur = secteurId;
    }
  }

  if (Object.keys(updateData).length === 0) {
    const err = new Error("Aucun champ à mettre à jour");
    err.status = 400;
    throw err;
  }

  return siteRepo.updateById(siteId, updateData);
};

// Valide un objet GeoJSON Point
const validateGeoPoint = (location) => {
  if (
    !location ||
    location.type !== "Point" ||
    !Array.isArray(location.coordinates) ||
    location.coordinates.length !== 2 ||
    location.coordinates[0] < -180 ||
    location.coordinates[0] > 180 ||
    location.coordinates[1] < -90 ||
    location.coordinates[1] > 90
  ) {
    const err = new Error(
      "Format GeoJSON invalide. Attendu : { type: 'Point', coordinates: [longitude, latitude] }"
    );
    err.status = 400;
    throw err;
  }
};

module.exports = { getSites, createSite, updateSite };
