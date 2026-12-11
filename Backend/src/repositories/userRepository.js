const User = require("../models/User");

// Trouve un utilisateur par email (avec le mot de passe pour la comparaison)
const findByEmail = (email) => User.findOne({ email }).select("+password");

// Trouve un utilisateur par id (sans le mot de passe)
const findById = (id) => User.findById(id).select("-password");

module.exports = { findByEmail, findById };
