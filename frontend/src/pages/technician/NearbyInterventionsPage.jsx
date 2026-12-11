import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ConfirmModal from '../../components/common/ConfirmModal';
import Layout from '../../components/common/Layout';
import MapView from '../../components/common/MapView';
import { AuthContext } from '../../context/authContext';
import {
  getInterventions,
  getProches,
  prendreEnCharge,
} from '../../services/interventionService';

export default function NearbyInterventionsPage() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [rayon, setRayon] = useState(15);
  const [results, setResults] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [activeMission, setActiveMission] = useState(null);

  const [loading, setLoading] = useState(false);
  const [checkingMission, setCheckingMission] = useState(true);
  const [error, setError] = useState('');

  const [takeTarget, setTakeTarget] = useState(null);
  const [taking, setTaking] = useState(false);

  const hasLocation = Boolean(user?.location?.coordinates?.length === 2);
  const isAvailable = Boolean(user?.availability);

  useEffect(() => {
    getInterventions()
      .then((list) => {
        const active = list.find(
          (m) => m.status === 'affectee' || m.status === 'en_cours'
        );
        setActiveMission(active || null);

        if (!active && isAvailable && hasLocation) {
          return getProches(15)
            .then((data) => {
              setResults(data);
              setSelectedId(data.length > 0 ? data[0]._id : null);
            })
            .catch((err) => {
              setError(err.message || 'Erreur lors de la recherche de proximité.');
              setResults([]);
            });
        }
        return null;
      })
      .catch(() => {})
      .finally(() => setCheckingMission(false));
  }, [isAvailable, hasLocation]);

  async function handleSearch(customRayon) {
    const r = customRayon ?? rayon;
    if (!isAvailable || !hasLocation || activeMission) return;

    setLoading(true);
    setError('');
    try {
      const data = await getProches(r);
      setResults(data);
      setSelectedId(data.length > 0 ? data[0]._id : null);
    } catch (err) {
      setError(err.message || 'Erreur lors de la recherche de proximité.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmTake() {
    if (!takeTarget) return;
    setTaking(true);
    setError('');
    try {
      const updated = await prendreEnCharge(takeTarget._id, rayon);
      setTakeTarget(null);
      navigate(`/tech/missions/${updated._id}`);
    } catch (err) {
      setTakeTarget(null);
      setError(err.message || 'Impossible de prendre en charge cette intervention.');
      handleSearch(rayon);
    } finally {
      setTaking(false);
    }
  }

  const techCoords = user?.location?.coordinates; // [lng, lat]
  const mapCenter = techCoords ? [techCoords[1], techCoords[0]] : [33.5731, -7.5898];

  const markers = [];
  if (techCoords) {
    markers.push({
      id: 'tech-pos',
      lat: techCoords[1],
      lng: techCoords[0],
      label: 'Votre position',
      color: '#0D9488',
    });
  }

  results.forEach((item, idx) => {
    if (item.location?.coordinates?.length === 2) {
      const isSelected = item._id === selectedId;
      markers.push({
        id: item._id,
        lat: item.location.coordinates[1],
        lng: item.location.coordinates[0],
        label: item.title,
        sublabel: `${item.site?.name || ''} • ${item.distanceKm ?? item.distance ?? ''} km`,
        color: isSelected ? '#2563EB' : '#A56A07',
        badge: `#${idx + 1}`,
        onClick: () => setSelectedId(item._id),
      });
    }
  });

  // Determine blocked/empty state
  let blockedState = null;
  if (!checkingMission) {
    if (activeMission) {
      blockedState = {
        icon: 'engineering',
        title: 'Vous avez déjà une mission active',
        desc: 'Terminez votre mission en cours avant de pouvoir rechercher ou accepter une nouvelle intervention.',
        ctaLabel: 'Voir ma mission active',
        ctaTo: `/tech/missions/${activeMission._id}`,
      };
    } else if (!isAvailable) {
      blockedState = {
        icon: 'toggle_off',
        title: 'Activez votre disponibilité',
        desc: 'Passez votre statut sur Disponible depuis le tableau de bord afin de rechercher et accepter des interventions.',
        ctaLabel: 'Aller au tableau de bord',
        ctaTo: '/tech/dashboard',
      };
    } else if (!hasLocation) {
      blockedState = {
        icon: 'location_off',
        title: "Enregistrez d'abord votre position",
        desc: 'Une position GPS enregistrée est indispensable pour rechercher les interventions proches.',
        ctaLabel: 'Définir ma position',
        ctaTo: '/tech/dashboard',
      };
    }
  }

  return (
    <Layout breadcrumb="Interventions à proximité">
      {/* Barre de recherche géographique */}
      <section className="bg-surface border border-outline-variant rounded-md p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="font-headline text-headline-md text-on-surface">
            Interventions à proximité
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant">
            Maximum 5 interventions disponibles affichées, triées de la plus proche à la plus éloignée.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3 bg-surface-container-low border border-outline-variant rounded px-3.5 py-2">
            <label htmlFor="radius-slider" className="font-label text-label-md text-on-surface whitespace-nowrap">
              Rayon :
            </label>
            <input
              id="radius-slider"
              type="range"
              min="0.1"
              max="50"
              step="0.5"
              value={rayon}
              onChange={(e) => setRayon(Number(e.target.value))}
              className="w-32 sm:w-44 accent-secondary cursor-pointer"
            />
            <span className="font-mono text-mono-md text-secondary font-semibold tabular-nums min-w-[65px] text-right">
              {rayon.toFixed(1).replace('.', ',')} km
            </span>
          </div>

          <button
            type="button"
            disabled={Boolean(blockedState) || loading}
            onClick={() => handleSearch(rayon)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-secondary text-on-secondary hover:bg-primary disabled:opacity-50 font-label text-label-lg shadow-sm transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">search</span>
            <span>{loading ? 'Recherche...' : 'Rechercher'}</span>
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded bg-danger-container border border-danger/30 p-4 text-on-danger-container font-body text-body-md">
          {error}
        </div>
      )}

      {/* Interface Map-First */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Carte interactive */}
        <section
          aria-label="Carte des interventions disponibles"
          className="lg:col-span-7 bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col min-h-[420px]"
        >
          <MapView
            center={mapCenter}
            zoom={12}
            heightClass="h-[460px] lg:h-[560px]"
            markers={markers}
            circle={
              techCoords
                ? { lat: techCoords[1], lng: techCoords[0], radiusMeters: rayon * 1000 }
                : null
            }
          />
          <div className="px-4 py-3 bg-surface-container-low border-t border-outline-variant flex flex-wrap items-center gap-5 text-body-sm text-on-surface-variant">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-accent" />
              Votre position
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-warning" />
              À prendre en charge
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-secondary" />
              Sélectionnée
            </span>
          </div>
        </section>

        {/* Panneau de résultats */}
        <section aria-label="Liste des interventions proches" className="lg:col-span-5 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-title text-title-md text-on-surface">
              {blockedState
                ? '0 intervention affichée'
                : `${results.length} intervention${results.length > 1 ? 's' : ''} disponible${results.length > 1 ? 's' : ''}`}
            </h2>
            <span className="font-body text-body-sm text-on-surface-variant">Tri : plus proche</span>
          </div>

          {checkingMission || loading ? (
            <div className="bg-surface border border-outline-variant rounded-md p-8 text-center text-on-surface-variant font-body text-body-md">
              Chargement...
            </div>
          ) : blockedState ? (
            <div className="bg-surface border border-outline-variant rounded-md p-8 text-center flex flex-col items-center justify-center gap-3 flex-1">
              <div className="w-12 h-12 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">{blockedState.icon}</span>
              </div>
              <h3 className="font-title text-title-md text-on-surface">{blockedState.title}</h3>
              <p className="font-body text-body-md text-on-surface-variant max-w-sm">
                {blockedState.desc}
              </p>
              <Link
                to={blockedState.ctaTo}
                className="mt-2 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-md"
              >
                {blockedState.ctaLabel}
              </Link>
            </div>
          ) : results.length === 0 ? (
            <div className="bg-surface border border-outline-variant rounded-md p-8 text-center flex flex-col items-center justify-center gap-3 flex-1">
              <div className="w-12 h-12 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">search_off</span>
              </div>
              <h3 className="font-title text-title-md text-on-surface">
                Aucune intervention dans ce rayon
              </h3>
              <p className="font-body text-body-md text-on-surface-variant max-w-sm">
                Élargissez le rayon de recherche jusqu&apos;à 50 km pour découvrir d&apos;autres demandes disponibles.
              </p>
              {rayon < 30 && (
                <button
                  type="button"
                  onClick={() => {
                    setRayon(30);
                    handleSearch(30);
                  }}
                  className="mt-2 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-md"
                >
                  Élargir à 30 km
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {results.map((item, idx) => {
                const isSelected = item._id === selectedId;
                const distDisplay =
                  item.distanceKm !== undefined
                    ? `${item.distanceKm} km`
                    : item.distance !== undefined
                    ? `${(item.distance / 1000).toFixed(2)} km`
                    : '';

                return (
                  <article
                    key={item._id}
                    onClick={() => setSelectedId(item._id)}
                    className={`cursor-pointer bg-surface rounded-md p-4 shadow-sm flex flex-col gap-3 transition-colors ${
                      isSelected
                        ? 'border-2 border-secondary'
                        : 'border border-outline-variant hover:border-secondary'
                    }`}
                  >
                    <header className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-title text-title-md text-on-surface">
                          #{idx + 1} • {item.title}
                        </h3>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {item.site?.name || 'Site'} • {item.secteur?.label || 'Secteur'}
                        </p>
                      </div>
                      {distDisplay && (
                        <span
                          className={`font-mono text-mono-sm px-2.5 py-1 rounded-full shrink-0 tabular-nums ${
                            isSelected
                              ? 'bg-accent-container text-on-accent-container'
                              : 'bg-surface-container text-on-surface'
                          }`}
                        >
                          {distDisplay}
                        </span>
                      )}
                    </header>

                    <footer className="flex items-center justify-end gap-2 pt-2 border-t border-outline-variant">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setTakeTarget(item);
                        }}
                        className="px-3.5 py-1.5 rounded bg-secondary text-on-secondary hover:bg-primary font-label text-label-md transition-colors"
                      >
                        Prendre en charge
                      </button>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <ConfirmModal
        isOpen={Boolean(takeTarget)}
        title="Confirmer la prise en charge"
        description="L'intervention passera au statut Affectée et deviendra votre mission active."
        confirmLabel="Accepter la mission"
        cancelLabel="Annuler"
        loading={taking}
        onConfirm={handleConfirmTake}
        onCancel={() => setTakeTarget(null)}
      >
        {takeTarget && (
          <div className="bg-surface-container-low border border-outline-variant rounded p-3.5">
            <p className="font-title text-title-sm text-on-surface">{takeTarget.title}</p>
            <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
              {takeTarget.site?.name} • {takeTarget.secteur?.label}
            </p>
          </div>
        )}
      </ConfirmModal>
    </Layout>
  );
}
