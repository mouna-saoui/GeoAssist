const statistiqueService = require("../services/statistiqueService");

// GET /api/statistiques/secteurs?dateDebut=...&dateFin=...
const getStatsSecteurs = async (req, res, next) => {
  try {
    const { dateDebut, dateFin } = req.query;
    const stats = await statistiqueService.getStatsByClient(req.userId, dateDebut, dateFin);
    res.json(stats);
  } catch (err) {
    next(err);
  }
};

module.exports = { getStatsSecteurs };
