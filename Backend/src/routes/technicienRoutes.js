const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/technicienController");
const { authenticate, authorize } = require("../middlewares/auth");

router.use(authenticate, authorize("technicien"));

// PATCH /api/techniciens/me/position
router.patch("/me/position", ctrl.updatePosition);

// PATCH /api/techniciens/me/disponibilite
router.patch("/me/disponibilite", ctrl.updateDisponibilite);

module.exports = router;
