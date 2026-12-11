require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../src/models/User");
const Secteur = require("../src/models/Secteur");
const Site = require("../src/models/Site");
const Intervention = require("../src/models/Intervention");

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  // Nettoyage
  await Promise.all([
    User.deleteMany(),
    Secteur.deleteMany(),
    Site.deleteMany(),
    Intervention.deleteMany(),
  ]);

  // ── Secteurs ─────────────────────────────────────────────────────────────────
  const [elec, plomb, clim] = await Secteur.insertMany([
    { code: "ELEC", label: "Électricité", isActive: true },
    { code: "PLOMB", label: "Plomberie", isActive: true },
    { code: "CLIM", label: "Climatisation", isActive: false },
  ]);

  // ── Users ─────────────────────────────────────────────────────────────────────
  const hash = (pwd) => bcrypt.hash(pwd, 10);

  const [client1, client2, tech1, tech2] = await User.insertMany([
    {
      name: "Alice Martin",
      email: "alice@geoassist.ma",
      password: await hash("password123"),
      role: "client",
    },
    {
      name: "Bob Dupont",
      email: "bob@geoassist.ma",
      password: await hash("password123"),
      role: "client",
    },
    {
      name: "Karim Techni",
      email: "karim@geoassist.ma",
      password: await hash("password123"),
      role: "technicien",
      availability: true,
      location: { type: "Point", coordinates: [-7.5898, 33.5731] }, // centre Casablanca
      lastPositionUpdate: new Date(),
    },
    {
      name: "Sara Techni",
      email: "sara@geoassist.ma",
      password: await hash("password123"),
      role: "technicien",
      availability: false,
      location: { type: "Point", coordinates: [-7.6712, 33.5892] }, // Ain Diab
      lastPositionUpdate: new Date(),
    },
  ]);

  // ── Sites (6 sites autour de Casablanca) ─────────────────────────────────────
  const [s1, s2, s3, s4, s5, s6] = await Site.insertMany([
    {
      name: "Immeuble Maarif",
      address: "Rue Maarif, Casablanca",
      client: client1._id,
      secteur: elec._id,
      location: { type: "Point", coordinates: [-7.6326, 33.5883] }, // ~4 km de tech1
    },
    {
      name: "Résidence Anfa",
      address: "Boulevard Anfa, Casablanca",
      client: client1._id,
      secteur: plomb._id,
      location: { type: "Point", coordinates: [-7.6512, 33.5801] }, // ~6 km de tech1
    },
    {
      name: "Villa Hay Hassani",
      address: "Hay Hassani, Casablanca",
      client: client1._id,
      secteur: clim._id,
      location: { type: "Point", coordinates: [-7.6701, 33.5601] }, // ~9 km de tech1
    },
    {
      name: "Bureau Sidi Maarouf",
      address: "Sidi Maarouf, Casablanca",
      client: client2._id,
      secteur: elec._id,
      location: { type: "Point", coordinates: [-7.6201, 33.5401] }, // ~8 km de tech1
    },
    {
      name: "Entrepôt Ain Sebaa",
      address: "Ain Sebaa, Casablanca",
      client: client2._id,
      secteur: plomb._id,
      location: { type: "Point", coordinates: [-7.5301, 33.6101] }, // ~7 km de tech1
    },
    {
      name: "Usine Mohammedia",
      address: "Zone industrielle, Mohammedia",
      client: client2._id,
      secteur: elec._id,
      location: { type: "Point", coordinates: [-7.3801, 33.6901] }, // ~22 km de tech1
    },
  ]);

  // ── Interventions (10 avec statuts variés) ────────────────────────────────────
  const now = new Date();
  const ago = (min) => new Date(now - min * 60 * 1000);

  await Intervention.insertMany([
    // 5 à prendre en charge (disponibles pour la recherche de proximité)
    {
      title: "Panne tableau électrique",
      description: "Disjoncteur principal hors service",
      client: client1._id,
      site: s1._id,
      secteur: elec._id,
      location: s1.location,
      status: "a_prendre_en_charge",
      statusHistory: [{ status: "a_prendre_en_charge", actor: client1._id, date: ago(120) }],
      createdAt: ago(120),
    },
    {
      title: "Fuite robinet cuisine",
      description: "Fuite importante sous l'évier",
      client: client1._id,
      site: s2._id,
      secteur: plomb._id,
      location: s2.location,
      status: "a_prendre_en_charge",
      statusHistory: [{ status: "a_prendre_en_charge", actor: client1._id, date: ago(90) }],
      createdAt: ago(90),
    },
    {
      title: "Climatiseur en panne",
      description: "Unité extérieure ne démarre plus",
      client: client1._id,
      site: s3._id,
      secteur: clim._id,
      location: s3.location,
      status: "a_prendre_en_charge",
      statusHistory: [{ status: "a_prendre_en_charge", actor: client1._id, date: ago(60) }],
      createdAt: ago(60),
    },
    {
      title: "Court-circuit bureau",
      description: "Odeur de brûlé dans le tableau",
      client: client2._id,
      site: s4._id,
      secteur: elec._id,
      location: s4.location,
      status: "a_prendre_en_charge",
      statusHistory: [{ status: "a_prendre_en_charge", actor: client2._id, date: ago(45) }],
      createdAt: ago(45),
    },
    {
      title: "Canalisation bouchée",
      description: "Évacuation entrepôt bloquée",
      client: client2._id,
      site: s5._id,
      secteur: plomb._id,
      location: s5.location,
      status: "a_prendre_en_charge",
      statusHistory: [{ status: "a_prendre_en_charge", actor: client2._id, date: ago(30) }],
      createdAt: ago(30),
    },
    // 1 affectée à tech1
    {
      title: "Prise électrique défectueuse",
      description: "Plusieurs prises hors service",
      client: client1._id,
      site: s1._id,
      secteur: elec._id,
      technicien: tech1._id,
      location: s1.location,
      status: "affectee",
      statusHistory: [
        { status: "a_prendre_en_charge", actor: client1._id, date: ago(200) },
        { status: "affectee", actor: tech1._id, date: ago(180) },
      ],
      createdAt: ago(200),
    },
    // 1 en cours par tech1
    {
      title: "Chauffe-eau en panne",
      description: "Résistance grillée",
      client: client1._id,
      site: s2._id,
      secteur: plomb._id,
      technicien: tech1._id,
      location: s2.location,
      status: "en_cours",
      statusHistory: [
        { status: "a_prendre_en_charge", actor: client1._id, date: ago(300) },
        { status: "affectee", actor: tech1._id, date: ago(280) },
        { status: "en_cours", actor: tech1._id, date: ago(260) },
      ],
      createdAt: ago(300),
    },
    // 3 terminées (pour les statistiques)
    {
      title: "Remplacement compteur",
      description: "Compteur électrique défaillant",
      client: client2._id,
      site: s6._id,
      secteur: elec._id,
      technicien: tech2._id,
      location: s6.location,
      status: "terminee",
      closedAt: ago(10),
      statusHistory: [
        { status: "a_prendre_en_charge", actor: client2._id, date: ago(40) },
        { status: "affectee", actor: tech2._id, date: ago(35) },
        { status: "en_cours", actor: tech2._id, date: ago(25) },
        { status: "terminee", actor: tech2._id, date: ago(10) },
      ],
      createdAt: ago(40),
    },
    {
      title: "Fuite toiture terrasse",
      description: "Infiltration d'eau après pluie",
      client: client2._id,
      site: s5._id,
      secteur: plomb._id,
      technicien: tech2._id,
      location: s5.location,
      status: "terminee",
      closedAt: ago(5),
      statusHistory: [
        { status: "a_prendre_en_charge", actor: client2._id, date: ago(95) },
        { status: "affectee", actor: tech2._id, date: ago(90) },
        { status: "en_cours", actor: tech2._id, date: ago(80) },
        { status: "terminee", actor: tech2._id, date: ago(5) },
      ],
      createdAt: ago(95),
    },
    {
      title: "Installation prise RJ45",
      description: "Câblage réseau à refaire",
      client: client1._id,
      site: s4._id,
      secteur: elec._id,
      technicien: tech1._id,
      location: s4.location,
      status: "terminee",
      closedAt: ago(20),
      statusHistory: [
        { status: "a_prendre_en_charge", actor: client1._id, date: ago(50) },
        { status: "affectee", actor: tech1._id, date: ago(45) },
        { status: "en_cours", actor: tech1._id, date: ago(40) },
        { status: "terminee", actor: tech1._id, date: ago(20) },
      ],
      createdAt: ago(50),
    },
  ]);

  console.log("✅ Seed terminé :");
  console.log("   - 2 clients, 2 techniciens");
  console.log("   - 3 secteurs (ELEC, PLOMB, CLIM)");
  console.log("   - 6 sites géolocalisés");
  console.log("   - 10 interventions (5 à prendre, 1 affectée, 1 en cours, 3 terminées)");
  console.log("\nComptes de test :");
  console.log("   alice@geoassist.ma / password123  (client)");
  console.log("   bob@geoassist.ma   / password123  (client)");
  console.log("   karim@geoassist.ma / password123  (technicien, disponible)");
  console.log("   sara@geoassist.ma  / password123  (technicien, indisponible)");

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
