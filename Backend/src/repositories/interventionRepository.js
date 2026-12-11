const Intervention = require("../models/Intervention");

// Liste les interventions selon le rôle
const findByClient = (clientId, filters) =>
  Intervention.find({ client: clientId, ...filters })
    .populate("site", "name address")
    .populate("secteur", "code label")
    .populate("technicien", "name email")
    .sort({ createdAt: -1 });

const findByTechnicien = (techId, filters) =>
  Intervention.find({ technicien: techId, ...filters })
    .populate("site", "name address")
    .populate("secteur", "code label")
    .populate("client", "name email")
    .sort({ createdAt: -1 });

// Détail complet avec notes et historique
const findById = (id) =>
  Intervention.findById(id)
    .populate("site", "name address location")
    .populate("secteur", "code label")
    .populate("client", "name email")
    .populate("technicien", "name email")
    .populate("notes.author", "name role")
    .populate("statusHistory.actor", "name role");

// Crée une intervention
const create = (data) => Intervention.create(data);

// Met à jour une intervention par id
const updateById = (id, data) =>
  Intervention.findByIdAndUpdate(id, data, { new: true });

// Vérifie si le technicien a déjà une mission active (affectee ou en_cours)
const findActiveMissionByTech = (techId) =>
  Intervention.findOne({
    technicien: techId,
    status: { $in: ["affectee", "en_cours"] },
  });

// Recherche par proximité avec $geoNear (agrégation obligatoire)
const findProches = (coordinates, maxDistanceMeters) =>
  Intervention.aggregate([
    {
      $geoNear: {
        near: { type: "Point", coordinates },
        distanceField: "distanceMeters",
        maxDistance: maxDistanceMeters,
        query: { status: "a_prendre_en_charge" }, // exclut affectee, en_cours, terminee
        spherical: true,
      },
    },
    { $limit: 5 },
    {
      $lookup: {
        from: "sites",
        localField: "site",
        foreignField: "_id",
        as: "site",
      },
    },
    { $unwind: "$site" },
    {
      $lookup: {
        from: "secteurs",
        localField: "secteur",
        foreignField: "_id",
        as: "secteur",
      },
    },
    { $unwind: "$secteur" },
    {
      $project: {
        _id: 1,
        title: 1,
        "site.name": 1,
        "secteur.code": 1,
        "secteur.label": 1,
        distanceKm: { $round: [{ $divide: ["$distanceMeters", 1000] }, 2] },
      },
    },
  ]);

module.exports = {
  findByClient,
  findByTechnicien,
  findById,
  create,
  updateById,
  findActiveMissionByTech,
  findProches,
};
