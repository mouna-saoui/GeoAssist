const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/interventionController");
const { authenticate, authorize } = require("../middlewares/auth");

// Toutes les routes nécessitent un token valide
router.use(authenticate);

// GET  /api/interventions         — client ou technicien
router.get("/", authorize("client", "technicien"), ctrl.getInterventions);

// GET  /api/interventions/proches — technicien disponible (avant /:id pour éviter le conflit)
router.get("/proches", authorize("technicien"), ctrl.getProches);

// POST /api/interventions         — client uniquement
router.post("/", authorize("client"), ctrl.createIntervention);

// GET  /api/interventions/:id     — client auteur ou technicien affecté
router.get("/:id", authorize("client", "technicien"), ctrl.getById);

// PATCH /api/interventions/:id/prise-en-charge — technicien disponible
router.patch("/:id/prise-en-charge", authorize("technicien"), ctrl.prendreEnCharge);

// PATCH /api/interventions/:id/statut — technicien affecté
router.patch("/:id/statut", authorize("technicien"), ctrl.updateStatut);

// POST /api/interventions/:id/notes — client auteur ou technicien affecté
router.post("/:id/notes", authorize("client", "technicien"), ctrl.addNote);

module.exports = router;
