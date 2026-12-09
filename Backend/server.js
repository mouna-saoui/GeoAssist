require("dotenv").config();
const express = require("express");
const swaggerUi = require("swagger-ui-express");
const connectDB = require("./src/config/db");
const swaggerSpec = require("./src/config/swagger");
const errorHandler = require("./src/middlewares/errorHandler");

const authRoutes = require("./src/routes/authRoutes");
const secteurRoutes = require("./src/routes/secteurRoutes");
const siteRoutes = require("./src/routes/siteRoutes");
const interventionRoutes = require("./src/routes/interventionRoutes");
const technicienRoutes = require("./src/routes/technicienRoutes");
const statistiqueRoutes = require("./src/routes/statistiqueRoutes");

const app = express();

app.use(express.json());

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

connectDB();

app.use("/api/auth", authRoutes);
app.use("/api/secteurs", secteurRoutes);
app.use("/api/sites", siteRoutes);
app.use("/api/interventions", interventionRoutes);
app.use("/api/techniciens", technicienRoutes);
app.use("/api/statistiques", statistiqueRoutes);

// Gestion centralisée des erreurs (doit être en dernier)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

module.exports = app;
