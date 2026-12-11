const User = require("../models/User");

// Met à jour la position et l'horodatage du technicien
const updatePosition = (techId, location) =>
  User.findByIdAndUpdate(
    techId,
    { location, lastPositionUpdate: new Date() },
    { new: true, select: "-password" }
  );

// Met à jour la disponibilité du technicien
const updateDisponibilite = (techId, availability) =>
  User.findByIdAndUpdate(
    techId,
    { availability },
    { new: true, select: "-password" }
  );

module.exports = { updatePosition, updateDisponibilite };
