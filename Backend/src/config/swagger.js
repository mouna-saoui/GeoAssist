const swaggerSpec = {
  openapi: "3.0.0",
  info: {
    title: "GeoAssist API",
    version: "1.0.0",
    description:
      "Documentation simple de l'API GeoAssist (gestion des sites, interventions géolocalisées, techniciens et statistiques).",
  },
  servers: [
    {
      url: "http://localhost:5000",
      description: "Serveur local",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Entrez votre token JWT (obtenu via POST /api/auth/login)",
      },
    },
    schemas: {
      GeoPoint: {
        type: "object",
        required: ["type", "coordinates"],
        properties: {
          type: { type: "string", enum: ["Point"], example: "Point" },
          coordinates: {
            type: "array",
            items: { type: "number" },
            minItems: 2,
            maxItems: 2,
            description: "Ordre GeoJSON : [longitude, latitude]",
            example: [-7.5898, 33.5731],
          },
        },
      },
      ErrorResponse: {
        type: "object",
        properties: {
          message: { type: "string", example: "Message d'erreur" },
        },
      },
      User: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string", example: "Alice Martin" },
          email: { type: "string", example: "alice@geoassist.ma" },
          role: { type: "string", enum: ["client", "technicien"] },
          availability: { type: "boolean" },
          location: { $ref: "#/components/schemas/GeoPoint" },
          lastPositionUpdate: { type: "string", format: "date-time" },
        },
      },
      Secteur: {
        type: "object",
        properties: {
          _id: { type: "string" },
          code: { type: "string", example: "ELEC" },
          label: { type: "string", example: "Électricité" },
          isActive: { type: "boolean", example: true },
        },
      },
      Site: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string", example: "Immeuble Maarif" },
          address: { type: "string", example: "Rue Maarif, Casablanca" },
          client: { type: "string" },
          secteur: { $ref: "#/components/schemas/Secteur" },
          location: { $ref: "#/components/schemas/GeoPoint" },
        },
      },
      Intervention: {
        type: "object",
        properties: {
          _id: { type: "string" },
          title: { type: "string", example: "Panne tableau électrique" },
          description: { type: "string", example: "Disjoncteur principal hors service" },
          status: {
            type: "string",
            enum: ["a_prendre_en_charge", "affectee", "en_cours", "terminee"],
          },
          location: { $ref: "#/components/schemas/GeoPoint" },
          createdAt: { type: "string", format: "date-time" },
          closedAt: { type: "string", format: "date-time", nullable: true },
        },
      },
    },
  },
  paths: {
    "/api/auth/login": {
      post: {
        tags: ["Authentification"],
        summary: "Connexion utilisateur",
        description: "Vérifie l'email et le mot de passe et retourne un token JWT.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", example: "alice@geoassist.ma" },
                  password: { type: "string", example: "password123" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Connexion réussie (retourne token et user)" },
          400: { description: "Email et mot de passe requis" },
          401: { description: "Email ou mot de passe incorrect" },
        },
      },
    },
    "/api/auth/me": {
      get: {
        tags: ["Authentification"],
        summary: "Profil de l'utilisateur connecté",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Profil utilisateur" },
          401: { description: "Token manquant, expiré ou invalide" },
          404: { description: "Utilisateur introuvable" },
        },
      },
    },
    "/api/secteurs": {
      get: {
        tags: ["Secteurs"],
        summary: "Lister les secteurs (Client)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "active",
            in: "query",
            required: false,
            schema: { type: "string", enum: ["true"] },
            description: "Mettre 'true' pour ne récupérer que les secteurs actifs",
          },
        ],
        responses: {
          200: { description: "Liste des secteurs" },
          401: { description: "Non authentifié" },
          403: { description: "Accès réservé aux clients" },
        },
      },
    },
    "/api/sites": {
      get: {
        tags: ["Sites"],
        summary: "Lister les sites du client connecté",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Liste des sites du client" },
          401: { description: "Non authentifié" },
          403: { description: "Accès réservé aux clients" },
        },
      },
      post: {
        tags: ["Sites"],
        summary: "Créer un nouveau site (Client)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "address", "secteurId", "location"],
                properties: {
                  name: { type: "string", example: "Entrepôt Nord" },
                  address: { type: "string", example: "14 Rue de l'Industrie, Casablanca" },
                  secteurId: { type: "string", example: "665f1a2b3c4d5e6f7a8b9c0d" },
                  location: { $ref: "#/components/schemas/GeoPoint" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Site créé avec succès" },
          400: { description: "Données invalides ou secteur inactif" },
          401: { description: "Non authentifié" },
          403: { description: "Accès réservé aux clients" },
          404: { description: "Secteur introuvable" },
        },
      },
    },
    "/api/sites/{id}": {
      patch: {
        tags: ["Sites"],
        summary: "Modifier un site du client",
        description:
          "Le nom et l'adresse sont toujours modifiables. Le secteur et la position sont figés après le premier signalement.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
            description: "Identifiant du site",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  address: { type: "string" },
                  secteurId: { type: "string" },
                  location: { $ref: "#/components/schemas/GeoPoint" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Site mis à jour" },
          400: { description: "Champs invalides ou modification figée après signalement" },
          401: { description: "Non authentifié" },
          403: { description: "Accès réservé aux clients" },
          404: { description: "Site ou secteur introuvable" },
        },
      },
    },
    "/api/interventions": {
      get: {
        tags: ["Interventions"],
        summary: "Lister les interventions (Client ou Technicien)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "status",
            in: "query",
            required: false,
            schema: {
              type: "string",
              enum: ["a_prendre_en_charge", "affectee", "en_cours", "terminee"],
            },
            description: "Filtrer par statut",
          },
          {
            name: "secteur",
            in: "query",
            required: false,
            schema: { type: "string" },
            description: "Filtrer par ID de secteur",
          },
        ],
        responses: {
          200: { description: "Liste des interventions" },
          401: { description: "Non authentifié" },
          403: { description: "Accès refusé" },
        },
      },
      post: {
        tags: ["Interventions"],
        summary: "Signaler une panne (Client)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["title", "siteId"],
                properties: {
                  title: { type: "string", example: "Panne électrique générale" },
                  description: { type: "string", example: "Coupure totale au rez-de-chaussée" },
                  siteId: { type: "string", example: "665f1a2b3c4d5e6f7a8b9c0d" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Intervention créée" },
          400: { description: "Champs requis manquants ou secteur inactif" },
          401: { description: "Non authentifié" },
          403: { description: "Site introuvable ou non autorisé" },
        },
      },
    },
    "/api/interventions/proches": {
      get: {
        tags: ["Interventions"],
        summary: "Rechercher jusqu'à 5 interventions proches (Technicien disponible)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "rayon",
            in: "query",
            required: true,
            schema: { type: "number", minimum: 0.1, maximum: 50, example: 15 },
            description: "Rayon de recherche en kilomètres (0.1 à 50)",
          },
        ],
        responses: {
          200: { description: "Liste des interventions proches triées par distance" },
          400: { description: "Rayon invalide ou position non enregistrée" },
          401: { description: "Non authentifié" },
          403: { description: "Technicien indisponible ou rôle invalide" },
        },
      },
    },
    "/api/interventions/{id}": {
      get: {
        tags: ["Interventions"],
        summary: "Consulter le détail d'une intervention",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
            description: "Identifiant de l'intervention",
          },
        ],
        responses: {
          200: { description: "Détail complet avec notes et historique" },
          401: { description: "Non authentifié" },
          403: { description: "Accès refusé (ni client auteur ni technicien affecté)" },
          404: { description: "Intervention introuvable" },
        },
      },
    },
    "/api/interventions/{id}/prise-en-charge": {
      patch: {
        tags: ["Interventions"],
        summary: "Prendre en charge une intervention (Technicien)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
            description: "Identifiant de l'intervention",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["rayon"],
                properties: {
                  rayon: { type: "number", example: 15 },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Intervention affectée au technicien" },
          400: { description: "Rayon invalide ou position non enregistrée" },
          401: { description: "Non authentifié" },
          403: { description: "Technicien indisponible ou intervention hors rayon" },
          404: { description: "Intervention introuvable" },
          409: { description: "Déjà une mission active ou intervention déjà prise" },
        },
      },
    },
    "/api/interventions/{id}/statut": {
      patch: {
        tags: ["Interventions"],
        summary: "Faire évoluer le statut d'une mission (Technicien affecté)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
            description: "Identifiant de l'intervention",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["status"],
                properties: {
                  status: { type: "string", enum: ["en_cours", "terminee"] },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Statut mis à jour" },
          400: { description: "Statut cible manquant ou invalide" },
          401: { description: "Non authentifié" },
          403: { description: "Accès refusé" },
          404: { description: "Intervention introuvable" },
          409: { description: "Transition de statut invalide" },
        },
      },
    },
    "/api/interventions/{id}/notes": {
      post: {
        tags: ["Interventions"],
        summary: "Ajouter une note au journal d'une intervention ouverte",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
            description: "Identifiant de l'intervention",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["text"],
                properties: {
                  text: {
                    type: "string",
                    minLength: 1,
                    maxLength: 1000,
                    example: "Pièce remplacée, tests en cours.",
                  },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Note ajoutée avec succès" },
          400: { description: "Note invalide ou intervention déjà clôturée" },
          401: { description: "Non authentifié" },
          403: { description: "Accès refusé" },
          404: { description: "Intervention introuvable" },
        },
      },
    },
    "/api/techniciens/me/position": {
      patch: {
        tags: ["Techniciens"],
        summary: "Mettre à jour la position GPS du technicien",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["location"],
                properties: {
                  location: { $ref: "#/components/schemas/GeoPoint" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Position et horodatage mis à jour" },
          400: { description: "Format GeoJSON invalide" },
          401: { description: "Non authentifié" },
          403: { description: "Accès réservé aux techniciens" },
        },
      },
    },
    "/api/techniciens/me/disponibilite": {
      patch: {
        tags: ["Techniciens"],
        summary: "Mettre à jour la disponibilité du technicien",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["availability"],
                properties: {
                  availability: { type: "boolean", example: true },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Disponibilité mise à jour" },
          400: { description: "Le champ availability doit être un booléen" },
          401: { description: "Non authentifié" },
          403: { description: "Accès réservé aux techniciens" },
        },
      },
    },
    "/api/statistiques/secteurs": {
      get: {
        tags: ["Statistiques"],
        summary: "Statistiques par secteur pour le client connecté",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "dateDebut",
            in: "query",
            required: false,
            schema: { type: "string", format: "date", example: "2026-01-01" },
          },
          {
            name: "dateFin",
            in: "query",
            required: false,
            schema: { type: "string", format: "date", example: "2026-12-31" },
          },
        ],
        responses: {
          200: { description: "Statistiques agrégées par secteur" },
          401: { description: "Non authentifié" },
          403: { description: "Accès réservé aux clients" },
        },
      },
    },
  },
};

module.exports = swaggerSpec;
