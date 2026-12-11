const siteService = require("../services/siteService");

// GET /api/sites
const getSites = async (req, res, next) => {
  try {
    const sites = await siteService.getSites(req.userId);
    res.json(sites);
  } catch (err) {
    next(err);
  }
};

// POST /api/sites
const createSite = async (req, res, next) => {
  try {
    const site = await siteService.createSite(req.userId, req.body);
    res.status(201).json(site);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/sites/:id
const updateSite = async (req, res, next) => {
  try {
    const site = await siteService.updateSite(req.userId, req.params.id, req.body);
    res.json(site);
  } catch (err) {
    next(err);
  }
};

module.exports = { getSites, createSite, updateSite };
