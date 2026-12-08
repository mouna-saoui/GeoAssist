const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/secteurController");
const { authenticate, authorize } = require("../middlewares/auth");

// GET /api/secteurs — client uniquement
router.get("/", authenticate, authorize("client"), ctrl.getSecteurs);

module.exports = router;
