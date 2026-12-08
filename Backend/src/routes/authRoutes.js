const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const { authenticate } = require("../middlewares/auth");

// POST /api/auth/login — public
router.post("/login", authController.login);

// GET /api/auth/me — authentifié
router.get("/me", authenticate, authController.getMe);

module.exports = router;
