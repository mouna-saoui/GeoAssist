const Site = require("../models/Site");
const Intervention = require("../models/Intervention");

const findByClient = (clientId) =>
  Site.find({ client: clientId })
    .populate("secteur", "code label isActive")
    .sort({ createdAt: -1 });

const findByIdAndClient = (id, clientId) =>
  Site.findOne({ _id: id, client: clientId }).populate("secteur", "code label isActive");

const create = (data) => Site.create(data);

const updateById = (id, data) =>
  Site.findByIdAndUpdate(id, data, { new: true }).populate("secteur", "code label isActive");

// Vérifie si le site a déjà au moins une intervention (pour figer point et secteur)
const hasInterventions = async (siteId) => {
  const count = await Intervention.countDocuments({ site: siteId });
  return count > 0;
};

module.exports = { findByClient, findByIdAndClient, create, updateById, hasInterventions };
