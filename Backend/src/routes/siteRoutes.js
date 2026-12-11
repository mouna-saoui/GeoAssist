const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/siteController");
const { authenticate, authorize } = require("../middlewares/auth");

// Toutes les routes sont réservées aux clients
router.use(authenticate, authorize("client"));

// GET  /api/sites
router.get("/", ctrl.getSites);

// POST /api/sites
router.post("/", ctrl.createSite);

// PATCH /api/sites/:id
router.patch("/:id", ctrl.updateSite);

module.exports = router;
