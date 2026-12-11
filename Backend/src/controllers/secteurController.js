const secteurService = require("../services/secteurService");

// GET /api/secteurs
const getSecteurs = async (req, res, next) => {
  try {
    const secteurs = await secteurService.getSecteurs(req.query);
    res.json(secteurs);
  } catch (err) {
    next(err);
  }
};

module.exports = { getSecteurs };
