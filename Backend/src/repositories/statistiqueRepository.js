const Intervention = require("../models/Intervention");
const mongoose = require("mongoose");

// Agrégation : statistiques par secteur pour un client sur une période
// Pipeline : $match → $group → $lookup → $project → $sort
const getStatsBySecteur = (clientId, dateDebut, dateFin) => {
  const match = { client: new mongoose.Types.ObjectId(clientId) };

  if (dateDebut || dateFin) {
    match.createdAt = {};
    if (dateDebut) match.createdAt.$gte = new Date(dateDebut);
    if (dateFin) match.createdAt.$lte = new Date(dateFin);
  }

  return Intervention.aggregate([
    { $match: match },
    {
      $group: {
        _id: "$secteur",
        total: { $sum: 1 },
        terminees: {
          $sum: { $cond: [{ $eq: ["$status", "terminee"] }, 1, 0] },
        },
        // Délai moyen en minutes, calculé uniquement sur les interventions terminées
        delaiMoyenMinutes: {
          $avg: {
            $cond: [
              { $and: [{ $eq: ["$status", "terminee"] }, { $ne: ["$closedAt", null] }] },
              { $divide: [{ $subtract: ["$closedAt", "$createdAt"] }, 60000] },
              null,
            ],
          },
        },
      },
    },
    {
      $lookup: {
        from: "secteurs",
        localField: "_id",
        foreignField: "_id",
        as: "secteur",
      },
    },
    { $unwind: "$secteur" },
    {
      $project: {
        _id: 0,
        secteur: {
          code: "$secteur.code",
          label: "$secteur.label",
          isActive: "$secteur.isActive",
        },
        total: 1,
        terminees: 1,
        delaiMoyenMinutes: { $round: ["$delaiMoyenMinutes", 1] },
      },
    },
    { $sort: { "secteur.label": 1 } },
  ]);
};

module.exports = { getStatsBySecteur };
