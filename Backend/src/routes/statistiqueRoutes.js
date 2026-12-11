const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/statistiqueController");
const { authenticate, authorize } = require("../middlewares/auth");

// GET /api/statistiques/secteurs — client uniquement
router.get("/secteurs", authenticate, authorize("client"), ctrl.getStatsSecteurs);

module.exports = router;
