// Gestion centralisée des erreurs
// Doit être monté en dernier dans server.js
const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || "Erreur interne du serveur";

  if (process.env.NODE_ENV !== "production") {
    console.error(`[${status}] ${message}`);
  }

  res.status(status).json({ message });
};

module.exports = errorHandler;
