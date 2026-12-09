const { describe, it } = require("node:test");
const assert = require("node:assert/strict");

const User = require("../models/User");
const interventionRepo = require("../repositories/interventionRepository");
const interventionService = require("../services/interventionService");

describe("interventionService", () => {
  const techId = "tech-1";
  const interventionId = "inter-1";
  const positionCasablanca = { type: "Point", coordinates: [-7.5898, 33.5731] };

  it("Une prise en charge valide prépare la mise à jour du statut, du technicien et de l'entrée d'historique", async (t) => {
    const interventionMiseAJour = {
      _id: interventionId,
      status: "affectee",
      technicien: techId,
      statusHistory: [{ status: "affectee", actor: techId }],
    };

    t.mock.method(User, "findById", async () => ({
      _id: techId,
      availability: true,
      location: positionCasablanca,
    }));
    t.mock.method(interventionRepo, "findActiveMissionByTech", async () => null);
    t.mock.method(interventionRepo, "findById", async () => ({
      _id: interventionId,
      status: "a_prendre_en_charge",
      location: positionCasablanca,
    }));
    const updateMock = t.mock.method(
      interventionRepo,
      "updateById",
      async () => interventionMiseAJour
    );

    const resultat = await interventionService.prendreEnCharge(interventionId, techId, 5);

    assert.equal(updateMock.mock.callCount(), 1);
    assert.deepEqual(updateMock.mock.calls[0].arguments, [
      interventionId,
      {
        $set: { status: "affectee", technicien: techId },
        $push: { statusHistory: { status: "affectee", actor: techId } },
      },
    ]);
    assert.deepEqual(resultat, interventionMiseAJour);
  });

  const casRefusPriseEnCharge = [
    {
      label: "indisponible",
      availability: false,
      missionActive: null,
      expectedStatus: 403,
      expectedMessage: "Vous devez être disponible",
    },
    {
      label: "déjà occupé",
      availability: true,
      missionActive: { _id: "inter-active", status: "affectee" },
      expectedStatus: 409,
      expectedMessage: "Vous avez déjà une mission active",
    },
  ];

  for (const cas of casRefusPriseEnCharge) {
    it(`Un technicien ${cas.label} ne peut pas prendre une nouvelle intervention`, async (t) => {
      t.mock.method(User, "findById", async () => ({
        _id: techId,
        availability: cas.availability,
        location: positionCasablanca,
      }));
      t.mock.method(interventionRepo, "findActiveMissionByTech", async () => cas.missionActive);
      const updateMock = t.mock.method(interventionRepo, "updateById", async () => null);

      await assert.rejects(
        () => interventionService.prendreEnCharge(interventionId, techId, 5),
        {
          status: cas.expectedStatus,
          message: cas.expectedMessage,
        }
      );

      assert.equal(updateMock.mock.callCount(), 0);
    });
  }

  it("Le technicien affecté ne peut clôturer une intervention encore au statut affecté", async (t) => {
    t.mock.method(interventionRepo, "findById", async () => ({
      _id: interventionId,
      status: "affectee",
      technicien: { _id: techId },
    }));
    const updateMock = t.mock.method(interventionRepo, "updateById", async () => null);

    await assert.rejects(
      () => interventionService.updateStatut(interventionId, techId, "terminee"),
      {
        status: 409,
        message: "Transition invalide : affectee → terminee",
      }
    );

    assert.equal(updateMock.mock.callCount(), 0);
  });
});
