import { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import InterventionJournal from '../../components/common/InterventionJournal';
import Layout from '../../components/common/Layout';
import MapView from '../../components/common/MapView';
import StatusBadge from '../../components/common/StatusBadge';
import { AuthContext } from '../../context/authContext';
import {
  addInterventionNote,
  getInterventionById,
  updateInterventionStatut,
} from '../../services/interventionService';

function formatDateTime(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function MissionDetailPage() {
  const { id } = useParams();
  const { user } = useContext(AuthContext);

  const [mission, setMission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [error, setError] = useState('');

  async function reloadMission() {
    const data = await getInterventionById(id);
    setMission(data);
  }

  useEffect(() => {
    getInterventionById(id)
      .then((data) => {
        setMission(data);
        setError('');
      })
      .catch((err) => {
        setError(err.message || 'Impossible de charger la mission.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  async function handleAdvanceStatus(targetStatus) {
    setUpdatingStatus(true);
    setError('');
    try {
      await updateInterventionStatut(id, targetStatus);
      await reloadMission();
    } catch (err) {
      setError(err.message || 'Impossible de mettre à jour le statut.');
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleAddNote(text) {
    await addInterventionNote(id, text);
    await reloadMission();
  }

  const siteCoords = mission?.location?.coordinates || mission?.site?.location?.coordinates;
  const techCoords = user?.location?.coordinates;

  const markers = [];
  if (techCoords) {
    markers.push({
      id: 'tech',
      lat: techCoords[1],
      lng: techCoords[0],
      label: 'Votre position',
      color: '#0D9488',
    });
  }
  if (siteCoords) {
    markers.push({
      id: 'site',
      lat: siteCoords[1],
      lng: siteCoords[0],
      label: mission.site?.name || mission.title,
      sublabel: mission.site?.address,
      color: '#2563EB',
    });
  }

  const mapCenter = siteCoords
    ? [siteCoords[1], siteCoords[0]]
    : techCoords
    ? [techCoords[1], techCoords[0]]
    : [33.5731, -7.5898];

  const isAffectee = mission?.status === 'affectee';
  const isEnCours = mission?.status === 'en_cours';
  const isTerminee = mission?.status === 'terminee';

  return (
    <Layout breadcrumb={mission ? mission.title : 'Détail mission'}>
      {loading ? (
        <div className="py-12 text-center text-on-surface-variant font-body text-body-md">
          Chargement de la mission...
        </div>
      ) : error && !mission ? (
        <div className="rounded bg-danger-container border border-danger/30 p-4 text-on-danger-container font-body text-body-md">
          {error}
        </div>
      ) : (
        <>
          {error && (
            <div className="rounded bg-danger-container border border-danger/30 p-4 text-on-danger-container font-body text-body-md">
              {error}
            </div>
          )}

          {/* En-tête de mission + Actions de workflow */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Link
                to="/tech/missions"
                aria-label="Retour"
                className="w-9 h-9 rounded border border-outline-variant bg-surface flex items-center justify-center text-on-surface hover:bg-surface-container shrink-0 mt-0.5"
              >
                <span className="material-symbols-outlined text-[20px]">arrow_back</span>
              </Link>
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="font-headline text-headline-lg text-on-surface">{mission.title}</h1>
                  <StatusBadge status={mission.status} />
                </div>
                <p className="font-mono text-mono-sm text-on-surface-variant mt-1 tabular-nums">
                  Créée le {formatDateTime(mission.createdAt)} • {mission.site?.name}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {isAffectee && (
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => handleAdvanceStatus('en_cours')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-secondary text-on-secondary hover:bg-primary disabled:opacity-60 font-label text-label-lg shadow-sm transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">play_arrow</span>
                  <span>{updatingStatus ? 'Démarrage...' : 'Démarrer la mission'}</span>
                </button>
              )}

              {isEnCours && (
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => handleAdvanceStatus('terminee')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-success text-on-primary hover:bg-primary disabled:opacity-60 font-label text-label-lg shadow-sm transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>
                  <span>{updatingStatus ? 'Clôture...' : 'Terminer la mission'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Barre de progression 3 étapes */}
          <section aria-label="Progression de la mission" className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div
                className={`flex items-center gap-3 p-3 rounded border ${
                  isAffectee || isEnCours || isTerminee
                    ? 'bg-secondary-container/60 border-secondary'
                    : 'bg-surface-container-low border-outline-variant'
                }`}
              >
                <span className="w-8 h-8 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-title text-title-sm">
                  1
                </span>
                <div>
                  <p className="font-title text-title-sm text-on-surface">Affectée</p>
                  <p className="font-body text-body-sm text-on-surface-variant">Mission réservée</p>
                </div>
              </div>

              <div
                className={`flex items-center gap-3 p-3 rounded border ${
                  isEnCours || isTerminee
                    ? 'bg-progress-container/70 border-progress'
                    : 'bg-surface-container-low border-outline-variant'
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-title text-title-sm ${
                    isEnCours || isTerminee
                      ? 'bg-progress text-on-primary'
                      : 'bg-surface-container-high text-on-surface'
                  }`}
                >
                  2
                </span>
                <div>
                  <p className="font-title text-title-sm text-on-surface">En cours</p>
                  <p className="font-body text-body-sm text-on-surface-variant">Intervention sur site</p>
                </div>
              </div>

              <div
                className={`flex items-center gap-3 p-3 rounded border ${
                  isTerminee
                    ? 'bg-success-container/70 border-success'
                    : 'bg-surface-container-low border-outline-variant'
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-title text-title-sm ${
                    isTerminee
                      ? 'bg-success text-on-primary'
                      : 'bg-surface-container-high text-on-surface'
                  }`}
                >
                  3
                </span>
                <div>
                  <p className="font-title text-title-sm text-on-surface">Terminée</p>
                  <p className="font-body text-body-sm text-on-surface-variant">Clôture définitive</p>
                </div>
              </div>
            </div>
          </section>

          {/* Informations + Carte + Journal */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <section className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-5">
                <h2 className="font-title text-title-lg text-on-surface border-b border-outline-variant pb-3">
                  Informations de mission
                </h2>

                <div>
                  <span className="font-label text-label-sm text-on-surface-variant">
                    Description de la panne
                  </span>
                  <p className="font-body text-body-md text-on-surface mt-1 text-pretty whitespace-pre-wrap">
                    {mission.description || 'Aucune description fournie.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-outline-variant">
                  <div>
                    <span className="font-label text-label-sm text-on-surface-variant">Site</span>
                    <p className="font-title text-title-md text-on-surface mt-0.5">
                      {mission.site?.name || '—'}
                    </p>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-on-surface-variant">Secteur</span>
                    <p className="font-body text-body-md text-on-surface mt-0.5">
                      {mission.secteur?.label || '—'}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Adresse d&apos;intervention
                    </span>
                    <p className="font-body text-body-md text-on-surface mt-0.5">
                      {mission.site?.address || '—'}
                    </p>
                  </div>
                </div>

                {isTerminee && (
                  <div className="rounded bg-success-container border border-success/30 p-4 flex items-center gap-3 text-on-success-container">
                    <span className="material-symbols-outlined text-[22px] text-success">verified</span>
                    <p className="font-body text-body-md">
                      Cette mission est clôturée. Vous êtes de nouveau libre pour accepter une nouvelle intervention.
                    </p>
                  </div>
                )}
              </section>

              <InterventionJournal intervention={mission} onAddNote={handleAddNote} />
            </div>

            <aside className="lg:col-span-5 bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
              <header className="px-5 py-4 border-b border-outline-variant flex items-center justify-between">
                <h2 className="font-title text-title-md text-on-surface">Localisation terrain</h2>
                {siteCoords && (
                  <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    {siteCoords[1].toFixed(4)}, {siteCoords[0].toFixed(4)}
                  </span>
                )}
              </header>
              <MapView center={mapCenter} zoom={13} heightClass="h-72" markers={markers} />
              <div className="px-5 py-3 bg-surface-container-low border-t border-outline-variant flex items-center gap-5 text-body-sm text-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-accent" />
                  Votre position
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary" />
                  Site d&apos;intervention
                </span>
              </div>
            </aside>
          </div>
        </>
      )}
    </Layout>
  );
}
