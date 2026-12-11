const technicienService = require("../services/technicienService");

// PATCH /api/techniciens/me/position
const updatePosition = async (req, res, next) => {
  try {
    const { location } = req.body;
    if (!location) return res.status(400).json({ message: "Le champ location est requis" });
    const user = await technicienService.updatePosition(req.userId, location);
    res.json(user);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/techniciens/me/disponibilite
const updateDisponibilite = async (req, res, next) => {
  try {
    const { availability } = req.body;
    if (availability === undefined)
      return res.status(400).json({ message: "Le champ availability est requis" });
    const user = await technicienService.updateDisponibilite(req.userId, availability);
    res.json(user);
  } catch (err) {
    next(err);
  }
};

module.exports = { updatePosition, updateDisponibilite };
