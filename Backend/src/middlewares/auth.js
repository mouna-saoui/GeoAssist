const jwt = require("jsonwebtoken");

// Vérifie le token JWT et attache userId + userRole à la requête
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token manquant ou invalide" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    req.userRole = decoded.role;
    next();
  } catch {
    res.status(401).json({ message: "Token expiré ou invalide" });
  }
};

// Restreint l'accès à certains rôles — le rôle vient du JWT déjà vérifié
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.userRole)) {
      return res.status(403).json({ message: "Accès refusé" });
    }
    next();
  };
};

module.exports = { authenticate, authorize };
