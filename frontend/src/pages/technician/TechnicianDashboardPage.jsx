import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import MapView from '../../components/common/MapView';
import StatusBadge from '../../components/common/StatusBadge';
import PositionModal from '../../components/technician/PositionModal';
import { AuthContext } from '../../context/authContext';
import { getInterventions, getProches } from '../../services/interventionService';
import { updateTechnicianAvailability, updateTechnicianPosition } from '../../services/technicianService';

function formatDateTime(dateStr) {
  if (!dateStr) return 'Jamais';
  return new Date(dateStr).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function TechnicianDashboardPage() {
  const { user, refreshUser } = useContext(AuthContext);
  const [missions, setMissions] = useState([]);
  const [nearby, setNearby] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingAvail, setTogglingAvail] = useState(false);
  const [positionModalOpen, setPositionModalOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getInterventions()
      .then((missionsData) => {
        setMissions(missionsData);
        const hasActive = missionsData.some(
          (m) => m.status === 'affectee' || m.status === 'en_cours'
        );

        if (user?.availability && user?.location?.coordinates && !hasActive) {
          return getProches(15)
            .then((proches) => setNearby(proches))
            .catch(() => setNearby([]));
        }
        setNearby([]);
        return null;
      })
      .catch((err) => {
        setError(err.message || 'Impossible de charger le tableau de bord.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [user?.availability, user?.location]);

  async function handleToggleAvailability() {
    setTogglingAvail(true);
    setError('');
    try {
      await updateTechnicianAvailability(!user.availability);
      await refreshUser();
    } catch (err) {
      setError(err.message || 'Impossible de modifier votre disponibilité.');
    } finally {
      setTogglingAvail(false);
    }
  }

  async function handleSavePosition(location) {
    await updateTechnicianPosition(location);
    await refreshUser();
  }

  const activeMission = missions.find(
    (m) => m.status === 'affectee' || m.status === 'en_cours'
  );
  const completedMissions = missions.filter((m) => m.status === 'terminee');

  const techCoords = user?.location?.coordinates; // [lng, lat]
  const mapCenter = techCoords ? [techCoords[1], techCoords[0]] : [33.5731, -7.5898];

  const mapMarkers = [];
  if (techCoords) {
    mapMarkers.push({
      id: 'tech-self',
      lat: techCoords[1],
      lng: techCoords[0],
      label: 'Ma position',
      color: '#0D9488',
    });
  }
  nearby.forEach((item, idx) => {
    if (item.location?.coordinates?.length === 2) {
      mapMarkers.push({
        id: item._id,
        lat: item.location.coordinates[1],
        lng: item.location.coordinates[0],
        label: item.title,
        sublabel: `${item.site?.name || ''} • ${item.distanceKm ?? ''} km`,
        color: '#A56A07',
        badge: String(idx + 1),
      });
    }
  });

  return (
    <Layout breadcrumb="Tableau de bord">
      {/* En-tête + Actions rapides */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Tableau de bord Technicien
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mt-0.5">
            Gérez votre disponibilité, votre position GPS et vos missions de terrain.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setPositionModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-container-low font-label text-label-lg transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">my_location</span>
            <span>Mettre à jour ma position</span>
          </button>
          <Link
            to="/tech/nearby"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-secondary text-on-secondary hover:bg-primary font-label text-label-lg shadow-sm transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">travel_explore</span>
            <span>Trouver à proximité</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded bg-danger-container border border-danger/30 p-4 text-on-danger-container font-body text-body-md">
          {error}
        </div>
      )}

      {/* 4 Cartes KPI */}
      <section aria-label="Indicateurs terrain" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        <article className="h-full bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-on-surface-variant">Disponibilité actuelle</h2>
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(user?.availability)}
              disabled={togglingAvail}
              onClick={handleToggleAvailability}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-secondary ${
                user?.availability ? 'bg-accent' : 'bg-outline'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-surface shadow transition-transform ${
                  user?.availability ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-headline text-headline-md text-on-surface">
              {user?.availability ? 'Disponible' : 'Indisponible'}
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">
              Cliquez pour basculer
            </span>
          </div>
        </article>

        <article className="h-full bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-on-surface-variant">Mission active</h2>
            <span className="w-9 h-9 rounded bg-progress-container text-on-progress-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">engineering</span>
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {activeMission ? 1 : 0}
            </p>
            <span className="font-label text-label-md text-progress">
              {activeMission ? (activeMission.status === 'en_cours' ? 'En cours' : 'Affectée') : 'Aucune'}
            </span>
          </div>
        </article>

        <article className="h-full bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-on-surface-variant">Missions terminées</h2>
            <span className="w-9 h-9 rounded bg-success-container text-on-success-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">verified</span>
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {completedMissions.length}
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">Total clôturées</span>
          </div>
        </article>

        <article className="h-full bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-on-surface-variant">Dernière position GPS</h2>
            <span className="w-9 h-9 rounded bg-accent-container text-on-accent-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">gps_fixed</span>
            </span>
          </header>
          <div className="flex flex-col gap-0.5">
            <p className="font-mono text-mono-md text-on-surface tabular-nums">
              {formatDateTime(user?.lastPositionUpdate)}
            </p>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {techCoords
                ? `${techCoords[1].toFixed(4)}, ${techCoords[0].toFixed(4)}`
                : 'Position non enregistrée'}
            </span>
          </div>
        </article>
      </section>

      {loading ? (
        <div className="py-12 text-center text-on-surface-variant font-body text-body-md">
          Chargement des données...
        </div>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Carte position + opportunités */}
          <div className="lg:col-span-7 bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
            <header className="px-5 py-4 border-b border-outline-variant flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-title text-title-md text-on-surface">
                  Carte de position &amp; opportunités
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {techCoords
                    ? 'Votre position actuelle et les pannes proches (rayon 15 km).'
                    : 'Enregistrez votre position pour visualiser les interventions proches.'}
                </p>
              </div>
              <Link to="/tech/nearby" className="font-label text-label-md text-secondary hover:underline">
                Ouvrir la recherche carte
              </Link>
            </header>

            <MapView
              center={mapCenter}
              zoom={12}
              heightClass="h-80"
              markers={mapMarkers}
              circle={
                techCoords
                  ? { lat: techCoords[1], lng: techCoords[0], radiusMeters: 15000 }
                  : null
              }
            />

            <div className="px-5 py-3 bg-surface-container-low border-t border-outline-variant flex flex-wrap items-center gap-5 text-body-sm text-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-accent" />
                Ma position
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-warning" />
                À prendre en charge
              </span>
            </div>
          </div>

          {/* Colonne droite : Mission active + Missions terminées */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-4">
              <header className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant">Mission active</span>
                  <h2 className="font-title text-title-lg text-on-surface mt-0.5">
                    {activeMission ? activeMission.title : 'Aucune mission en cours'}
                  </h2>
                </div>
                {activeMission && <StatusBadge status={activeMission.status} />}
              </header>

              {activeMission ? (
                <>
                  <div className="text-body-sm text-on-surface-variant flex flex-col gap-1">
                    <p className="font-medium text-on-surface">
                      {activeMission.site?.name} — {activeMission.secteur?.label}
                    </p>
                    <p>{activeMission.site?.address}</p>
                  </div>
                  <footer className="pt-3 border-t border-outline-variant flex items-center justify-end gap-2">
                    <Link
                      to={`/tech/missions/${activeMission._id}`}
                      className="px-4 py-2 rounded bg-secondary text-on-secondary hover:bg-primary font-label text-label-md transition-colors"
                    >
                      Gérer la mission
                    </Link>
                  </footer>
                </>
              ) : (
                <p className="font-body text-body-sm text-on-surface-variant">
                  Activez votre disponibilité et recherchez une intervention à proximité pour démarrer une mission.
                </p>
              )}
            </article>

            <article className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-4">
              <header className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-on-surface">Missions terminées récentes</h2>
                <Link to="/tech/missions" className="font-label text-label-sm text-secondary hover:underline">
                  Voir tout
                </Link>
              </header>
              {completedMissions.length === 0 ? (
                <p className="font-body text-body-sm text-on-surface-variant">
                  Aucune mission terminée pour le moment.
                </p>
              ) : (
                <ul className="divide-y divide-outline-variant">
                  {completedMissions.slice(0, 3).map((m) => (
                    <li key={m._id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          to={`/tech/missions/${m._id}`}
                          className="font-title text-title-sm text-on-surface hover:text-secondary truncate block"
                        >
                          {m.title}
                        </Link>
                        <p className="font-body text-body-sm text-on-surface-variant truncate">
                          {m.site?.name} • {formatDateTime(m.closedAt || m.createdAt)}
                        </p>
                      </div>
                      <StatusBadge status={m.status} />
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </div>
        </section>
      )}

      {positionModalOpen && (
        <PositionModal
          currentLocation={user?.location}
          onSave={handleSavePosition}
          onClose={() => setPositionModalOpen(false)}
        />
      )}
    </Layout>
  );
}
