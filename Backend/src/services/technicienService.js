const technicienRepo = require("../repositories/technicienRepository");

// Valide le format GeoJSON Point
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

// PATCH /api/techniciens/me/position
const updatePosition = (techId, location) => {
  validateGeoPoint(location);
  return technicienRepo.updatePosition(techId, location);
};

// PATCH /api/techniciens/me/disponibilite
const updateDisponibilite = (techId, availability) => {
  if (typeof availability !== "boolean") {
    const err = new Error("Le champ availability doit être un booléen");
    err.status = 400;
    throw err;
  }
  return technicienRepo.updateDisponibilite(techId, availability);
};

module.exports = { updatePosition, updateDisponibilite };
