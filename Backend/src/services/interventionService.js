const interventionRepo = require("../repositories/interventionRepository");
const Site = require("../models/Site");
const User = require("../models/User");

// ── GET /api/interventions ────────────────────────────────────────────────────
const getInterventions = (userId, role, query) => {
  const filters = {};
  if (query.status) filters.status = query.status;
  if (query.secteur) filters.secteur = query.secteur;

  if (role === "client") return interventionRepo.findByClient(userId, filters);
  return interventionRepo.findByTechnicien(userId, filters);
};

// ── POST /api/interventions ───────────────────────────────────────────────────
const createIntervention = async (clientId, body) => {
  const { title, description, siteId } = body;

  // Le site doit appartenir au client
  const site = await Site.findOne({ _id: siteId, client: clientId }).populate("secteur");
  if (!site) {
    const err = new Error("Site introuvable ou non autorisé");
    err.status = 403;
    throw err;
  }

  // Le secteur du site doit être actif
  if (!site.secteur.isActive) {
    const err = new Error("Le secteur de ce site est inactif");
    err.status = 400;
    throw err;
  }

  const intervention = await interventionRepo.create({
    title,
    description,
    client: clientId,
    site: site._id,
    secteur: site.secteur._id,
    location: site.location, // copie obligatoire pour $geoNear
    status: "a_prendre_en_charge",
    statusHistory: [{ status: "a_prendre_en_charge", actor: clientId }],
  });

  return intervention;
};

// ── GET /api/interventions/proches ────────────────────────────────────────────
const getProches = async (techId, rayon) => {
  const tech = await User.findById(techId);

  if (!tech.availability) {
    const err = new Error("Vous devez être disponible pour rechercher des interventions");
    err.status = 403;
    throw err;
  }
  if (!tech.location) {
    const err = new Error("Position non enregistrée");
    err.status = 400;
    throw err;
  }

  const rayonKm = parseFloat(rayon);
  if (!rayonKm || rayonKm < 0.1 || rayonKm > 50) {
    const err = new Error("Le rayon doit être compris entre 0.1 et 50 km");
    err.status = 400;
    throw err;
  }

  return interventionRepo.findProches(tech.location.coordinates, rayonKm * 1000);
};

// ── GET /api/interventions/:id ────────────────────────────────────────────────
const getById = async (interventionId, userId, role) => {
  const intervention = await interventionRepo.findById(interventionId);
  if (!intervention) {
    const err = new Error("Intervention introuvable");
    err.status = 404;
    throw err;
  }

  const isClient = role === "client" && intervention.client._id.toString() === userId;
  const isTech =
    role === "technicien" &&
    intervention.technicien &&
    intervention.technicien._id.toString() === userId;

  if (!isClient && !isTech) {
    const err = new Error("Accès refusé");
    err.status = 403;
    throw err;
  }

  return intervention;
};

// ── PATCH /api/interventions/:id/prise-en-charge ──────────────────────────────
const prendreEnCharge = async (interventionId, techId, rayon) => {
  const tech = await User.findById(techId);

  // Règles d'éligibilité
  if (!tech.availability) {
    const err = new Error("Vous devez être disponible");
    err.status = 403;
    throw err;
  }
  if (!tech.location) {
    const err = new Error("Position non enregistrée");
    err.status = 400;
    throw err;
  }

  const missionActive = await interventionRepo.findActiveMissionByTech(techId);
  if (missionActive) {
    const err = new Error("Vous avez déjà une mission active");
    err.status = 409;
    throw err;
  }

  const intervention = await interventionRepo.findById(interventionId);
  if (!intervention) {
    const err = new Error("Intervention introuvable");
    err.status = 404;
    throw err;
  }

  if (intervention.status !== "a_prendre_en_charge") {
    const err = new Error("Cette intervention n'est plus disponible");
    err.status = 409;
    throw err;
  }

  // Vérification de la proximité
  const rayonKm = parseFloat(rayon);
  if (!rayonKm || rayonKm < 0.1 || rayonKm > 50) {
    const err = new Error("Rayon invalide (0.1 à 50 km)");
    err.status = 400;
    throw err;
  }

  const [lng, lat] = tech.location.coordinates;
  const [iLng, iLat] = intervention.location.coordinates;
  const distanceKm = haversine(lat, lng, iLat, iLng);

  if (distanceKm > rayonKm) {
    const err = new Error("Intervention hors du rayon sélectionné");
    err.status = 403;
    throw err;
  }

  // Mise à jour atomique : on vérifie que le statut est encore "a_prendre_en_charge"
  const updated = await interventionRepo.updateById(interventionId, {
    $set: { status: "affectee", technicien: techId },
    $push: { statusHistory: { status: "affectee", actor: techId } },
  });

  if (!updated) {
    const err = new Error("Prise en charge échouée, réessayez");
    err.status = 409;
    throw err;
  }

  return updated;
};

// ── PATCH /api/interventions/:id/statut ───────────────────────────────────────
const updateStatut = async (interventionId, techId, targetStatus) => {
  const allowed = ["en_cours", "terminee"];
  if (!allowed.includes(targetStatus)) {
    const err = new Error("Statut cible invalide");
    err.status = 400;
    throw err;
  }

  const intervention = await interventionRepo.findById(interventionId);
  if (!intervention) {
    const err = new Error("Intervention introuvable");
    err.status = 404;
    throw err;
  }

  if (!intervention.technicien || intervention.technicien._id.toString() !== techId) {
    const err = new Error("Accès refusé");
    err.status = 403;
    throw err;
  }

  // Transitions valides : affectee → en_cours → terminee
  const transitions = { affectee: "en_cours", en_cours: "terminee" };
  if (transitions[intervention.status] !== targetStatus) {
    const err = new Error(
      `Transition invalide : ${intervention.status} → ${targetStatus}`
    );
    err.status = 409;
    throw err;
  }

  const updateData = {
    $set: { status: targetStatus },
    $push: { statusHistory: { status: targetStatus, actor: techId } },
  };

  if (targetStatus === "terminee") {
    updateData.$set.closedAt = new Date();
  }

  return interventionRepo.updateById(interventionId, updateData);
};

// ── POST /api/interventions/:id/notes ─────────────────────────────────────────
const addNote = async (interventionId, userId, role, text) => {
  if (!text || text.trim().length === 0 || text.length > 1000) {
    const err = new Error("La note doit contenir entre 1 et 1000 caractères");
    err.status = 400;
    throw err;
  }

  const intervention = await interventionRepo.findById(interventionId);
  if (!intervention) {
    const err = new Error("Intervention introuvable");
    err.status = 404;
    throw err;
  }

  if (intervention.status === "terminee") {
    const err = new Error("Impossible d'ajouter une note après clôture");
    err.status = 400;
    throw err;
  }

  const isClient = role === "client" && intervention.client._id.toString() === userId;
  const isTech =
    role === "technicien" &&
    intervention.technicien &&
    intervention.technicien._id.toString() === userId;

  if (!isClient && !isTech) {
    const err = new Error("Accès refusé");
    err.status = 403;
    throw err;
  }

  return interventionRepo.updateById(interventionId, {
    $push: { notes: { text: text.trim(), author: userId } },
  });
};

// ── Utilitaire : distance Haversine en km ─────────────────────────────────────
const haversine = (lat1, lng1, lat2, lng2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

module.exports = {
  getInterventions,
  createIntervention,
  getProches,
  getById,
  prendreEnCharge,
  updateStatut,
  addNote,
};
