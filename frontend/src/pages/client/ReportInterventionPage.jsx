import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmModal from '../../components/common/ConfirmModal';
import Layout from '../../components/common/Layout';
import MapView from '../../components/common/MapView';
import StatusBadge from '../../components/common/StatusBadge';
import { createIntervention } from '../../services/interventionService';
import { getSites } from '../../services/siteService';

export default function ReportInterventionPage() {
  const [sites, setSites] = useState([]);
  const [siteId, setSiteId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const [loadingSites, setLoadingSites] = useState(true);
  const [error, setError] = useState('');
  const [titleError, setTitleError] = useState('');
  const [descError, setDescError] = useState('');

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdIntervention, setCreatedIntervention] = useState(null);

  useEffect(() => {
    getSites()
      .then((data) => {
        // Only sites in active sectors can receive a new breakdown report
        const eligibleSites = data.filter((s) => s.secteur?.isActive);
        setSites(eligibleSites);
        if (eligibleSites.length > 0) {
          setSiteId(eligibleSites[0]._id);
        }
      })
      .catch((err) => {
        setError(err.message || 'Impossible de charger vos sites.');
      })
      .finally(() => {
        setLoadingSites(false);
      });
  }, []);

  const selectedSite = sites.find((s) => s._id === siteId) || null;
  const coords = selectedSite?.location?.coordinates; // [lng, lat]

  function handleFormSubmit(e) {
    e.preventDefault();
    setError('');
    let valid = true;

    if (!siteId) {
      setError('Veuillez sélectionner un site dans un secteur actif.');
      valid = false;
    }

    if (!title.trim()) {
      setTitleError("Veuillez saisir un titre explicite pour l'intervention.");
      valid = false;
    } else {
      setTitleError('');
    }

    if (!description.trim()) {
      setDescError("Veuillez fournir une description détaillée de l'incident.");
      valid = false;
    } else {
      setDescError('');
    }

    if (valid) {
      setConfirmOpen(true);
    }
  }

  async function handleConfirmSubmission() {
    setSubmitting(true);
    setError('');
    try {
      const created = await createIntervention({
        siteId,
        title: title.trim(),
        description: description.trim(),
      });
      setCreatedIntervention(created);
      setConfirmOpen(false);
      setTitle('');
      setDescription('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setConfirmOpen(false);
      setError(err.message || "Erreur lors de l'enregistrement de l'intervention.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout breadcrumb="Signaler une intervention">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">Signaler une intervention</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-0.5">
            Sélectionnez le site concerné et décrivez la panne pour alerter les techniciens du secteur.
          </p>
        </div>
      </div>

      {createdIntervention && (
        <div
          role="status"
          className="bg-success-container border border-success/30 rounded-md p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-[24px] text-success shrink-0 mt-0.5">
              check_circle
            </span>
            <div>
              <h2 className="font-title text-title-md text-on-success-container">
                Intervention enregistrée avec succès
              </h2>
              <p className="font-body text-body-md text-on-success-container mt-0.5">
                Votre demande est désormais visible par les techniciens disponibles à proximité.
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <span className="font-label text-label-sm text-on-success-container">Statut initial :</span>
                <StatusBadge status={createdIntervention.status} />
              </div>
            </div>
          </div>
          <Link
            to={`/client/interventions/${createdIntervention._id}`}
            className="px-4 py-2 rounded bg-success text-on-primary font-label text-label-md shrink-0 text-center"
          >
            Voir l&apos;intervention
          </Link>
        </div>
      )}

      {error && (
        <div className="rounded bg-danger-container border border-danger/30 p-4 text-on-danger-container font-body text-body-md">
          {error}
        </div>
      )}

      {loadingSites ? (
        <div className="py-12 text-center text-on-surface-variant font-body text-body-md">
          Chargement de vos sites...
        </div>
      ) : sites.length === 0 ? (
        <div className="bg-surface border border-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[36px] text-warning">domain_disabled</span>
          <h2 className="font-title text-title-lg text-on-surface">Aucun site éligible</h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            Vous devez disposer d&apos;au moins un site rattaché à un secteur actif pour signaler une panne.
          </p>
          <Link
            to="/client/sites"
            className="mt-2 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-md"
          >
            Gérer mes sites
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Formulaire */}
          <form
            onSubmit={handleFormSubmit}
            className="lg:col-span-7 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-5"
            noValidate
          >
            <h2 className="font-title text-title-lg text-on-surface border-b border-outline-variant pb-3">
              Informations de la panne
            </h2>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Site technique concerné <span className="text-danger">*</span>
              </span>
              <select
                value={siteId}
                onChange={(e) => setSiteId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none"
              >
                {sites.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} — {s.secteur?.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Titre de l&apos;intervention <span className="text-danger">*</span>
              </span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex. Panne tableau électrique, Fuite réseau..."
                className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none"
              />
              {titleError && <span className="font-body text-body-sm text-danger">{titleError}</span>}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Description détaillée <span className="text-danger">*</span>
              </span>
              <textarea
                rows={5}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Décrivez les symptômes observés, les codes d'erreur et les contraintes d'accès..."
                className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none"
              />
              {descError && <span className="font-body text-body-sm text-danger">{descError}</span>}
            </label>

            <div className="pt-3 border-t border-outline-variant flex flex-wrap items-center justify-end gap-3">
              <Link
                to="/client/dashboard"
                className="px-4 py-2.5 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low font-label text-label-lg transition-colors"
              >
                Annuler
              </Link>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-secondary text-on-secondary hover:bg-primary font-label text-label-lg shadow-sm transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">send</span>
                <span>Soumettre la demande</span>
              </button>
            </div>
          </form>

          {/* Aperçu du site sélectionné + Carte */}
          {selectedSite && (
            <aside className="lg:col-span-5 bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
              <header className="px-5 py-4 border-b border-outline-variant flex items-center justify-between">
                <h2 className="font-title text-title-md text-on-surface">Localisation du site sélectionné</h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                  <span className="material-symbols-outlined text-[14px]">location_on</span>
                  Position vérifiée
                </span>
              </header>

              {coords && (
                <MapView
                  center={[coords[1], coords[0]]}
                  zoom={14}
                  heightClass="h-64"
                  markers={[
                    {
                      id: selectedSite._id,
                      lat: coords[1],
                      lng: coords[0],
                      label: selectedSite.name,
                      sublabel: selectedSite.address,
                      color: '#172B4D',
                    },
                  ]}
                />
              )}

              <div className="p-5 flex flex-col gap-3">
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant">Nom du site</span>
                  <p className="font-title text-title-md text-on-surface">{selectedSite.name}</p>
                </div>
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant">Adresse complète</span>
                  <p className="font-body text-body-md text-on-surface">{selectedSite.address}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-outline-variant">
                  <div>
                    <span className="font-label text-label-sm text-on-surface-variant">Secteur</span>
                    <p className="font-body text-body-md text-on-surface font-medium">
                      {selectedSite.secteur?.label}
                    </p>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-on-surface-variant">Coordonnées GPS</span>
                    <p className="font-mono text-mono-sm text-on-surface tabular-nums">
                      {coords ? `${coords[1].toFixed(4)}, ${coords[0].toFixed(4)}` : '—'}
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={confirmOpen}
        title="Confirmer le signalement"
        description="Vérifiez les informations avant publication aux techniciens."
        confirmLabel="Confirmer l'envoi"
        cancelLabel="Modifier"
        loading={submitting}
        onConfirm={handleConfirmSubmission}
        onCancel={() => setConfirmOpen(false)}
      >
        <div className="bg-surface-container-low border border-outline-variant rounded p-3.5 flex flex-col gap-1.5">
          <p className="font-title text-title-sm text-on-surface">{title}</p>
          <p className="font-body text-body-sm text-on-surface-variant">
            {selectedSite?.name} • {selectedSite?.secteur?.label}
          </p>
        </div>
      </ConfirmModal>
    </Layout>
  );
}
