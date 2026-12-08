const Secteur = require("../models/Secteur");

const findAll = (filters = {}) => Secteur.find(filters).sort({ label: 1 });

const findById = (id) => Secteur.findById(id);

module.exports = { findAll, findById };
