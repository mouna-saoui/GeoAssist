const interventionService = require("../services/interventionService");

// GET /api/interventions
const getInterventions = async (req, res, next) => {
  try {
    const interventions = await interventionService.getInterventions(
      req.userId,
      req.userRole,
      req.query
    );
    res.json(interventions);
  } catch (err) {
    next(err);
  }
};

// POST /api/interventions
const createIntervention = async (req, res, next) => {
  try {
    const { title, description, siteId } = req.body;
    if (!title || !siteId) {
      return res.status(400).json({ message: "title et siteId sont requis" });
    }
    const intervention = await interventionService.createIntervention(req.userId, req.body);
    res.status(201).json(intervention);
  } catch (err) {
    next(err);
  }
};

// GET /api/interventions/proches
const getProches = async (req, res, next) => {
  try {
    const { rayon } = req.query;
    if (!rayon) return res.status(400).json({ message: "Le paramètre rayon est requis" });
    const results = await interventionService.getProches(req.userId, rayon);
    res.json(results);
  } catch (err) {
    next(err);
  }
};

// GET /api/interventions/:id
const getById = async (req, res, next) => {
  try {
    const intervention = await interventionService.getById(
      req.params.id,
      req.userId,
      req.userRole
    );
    res.json(intervention);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/interventions/:id/prise-en-charge
const prendreEnCharge = async (req, res, next) => {
  try {
    const { rayon } = req.body;
    if (!rayon) return res.status(400).json({ message: "Le champ rayon est requis" });
    const intervention = await interventionService.prendreEnCharge(
      req.params.id,
      req.userId,
      rayon
    );
    res.json(intervention);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/interventions/:id/statut
const updateStatut = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: "Le champ status est requis" });
    const intervention = await interventionService.updateStatut(
      req.params.id,
      req.userId,
      status
    );
    res.json(intervention);
  } catch (err) {
    next(err);
  }
};

// POST /api/interventions/:id/notes
const addNote = async (req, res, next) => {
  try {
    const { text } = req.body;
    const intervention = await interventionService.addNote(
      req.params.id,
      req.userId,
      req.userRole,
      text
    );
    res.status(201).json(intervention);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getInterventions,
  createIntervention,
  getProches,
  getById,
  prendreEnCharge,
  updateStatut,
  addNote,
};
