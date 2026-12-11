import { useEffect, useState } from 'react';
import SiteFormModal from '../../components/client/SiteFormModal';
import Layout from '../../components/common/Layout';
import MapView from '../../components/common/MapView';
import { getInterventions } from '../../services/interventionService';
import { createSite, getSecteurs, getSites, updateSite } from '../../services/siteService';

export default function ClientSitesPage() {
  const [sites, setSites] = useState([]);
  const [activeSecteurs, setActiveSecteurs] = useState([]);
  const [lockedSiteIds, setLockedSiteIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSite, setEditingSite] = useState(null);

  useEffect(() => {
    Promise.all([getSites(), getSecteurs(true), getInterventions()])
      .then(([sitesData, secteursData, interventionsData]) => {
        setSites(sitesData);
        setActiveSecteurs(secteursData);

        const locked = [];
        interventionsData.forEach((inv) => {
          const sId = inv.site?._id || inv.site;
          if (sId && !locked.includes(sId)) {
            locked.push(sId);
          }
        });
        setLockedSiteIds(locked);
      })
      .catch((err) => {
        setError(err.message || 'Erreur lors du chargement des sites.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  async function reloadData() {
    setLoading(true);
    setError('');
    try {
      const [sitesData, secteursData, interventionsData] = await Promise.all([
        getSites(),
        getSecteurs(true),
        getInterventions(),
      ]);
      setSites(sitesData);
      setActiveSecteurs(secteursData);
      const locked = [];
      interventionsData.forEach((inv) => {
        const sId = inv.site?._id || inv.site;
        if (sId && !locked.includes(sId)) {
          locked.push(sId);
        }
      });
      setLockedSiteIds(locked);
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement des sites.');
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditingSite(null);
    setModalOpen(true);
  }

  function openEdit(site) {
    setEditingSite(site);
    setModalOpen(true);
  }

  async function handleSaveSite(payload) {
    if (editingSite) {
      await updateSite(editingSite._id, payload);
    } else {
      await createSite(payload);
    }
    await reloadData();
  }

  const mapMarkers = sites
    .filter((s) => s.location?.coordinates?.length === 2)
    .map((s) => ({
      id: s._id,
      lat: s.location.coordinates[1],
      lng: s.location.coordinates[0],
      label: s.name,
      sublabel: `${s.secteur?.label || ''} • ${s.address}`,
      color: '#172B4D',
    }));

  const defaultCenter =
    mapMarkers.length > 0 ? [mapMarkers[0].lat, mapMarkers[0].lng] : [33.5731, -7.5898];

  return (
    <Layout breadcrumb="Mes sites">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">Mes sites</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-0.5">
            Gérez vos sites techniques géolocalisés. La position et le secteur sont figés dès le premier signalement.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-secondary text-on-secondary hover:bg-primary font-label text-label-lg shadow-sm transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">add_location_alt</span>
          <span>Nouveau site</span>
        </button>
      </div>

      {error && (
        <div className="rounded bg-danger-container border border-danger/30 p-4 text-on-danger-container font-body text-body-md">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-on-surface-variant font-body text-body-md">
          Chargement de vos sites...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Liste des sites */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {sites.length === 0 ? (
              <div className="bg-surface border border-outline-variant rounded-md p-8 text-center">
                <p className="font-title text-title-md text-on-surface">Aucun site enregistré</p>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">
                  Ajoutez votre premier site pour pouvoir signaler des pannes.
                </p>
              </div>
            ) : (
              sites.map((site) => {
                const isLocked = lockedSiteIds.includes(site._id);
                const coords = site.location?.coordinates;

                return (
                  <article
                    key={site._id}
                    className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-title text-title-lg text-on-surface">{site.name}</h2>
                        <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                          {site.secteur?.label || 'Secteur'}
                        </span>
                        {site.secteur && !site.secteur.isActive && (
                          <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">
                            Secteur inactif
                          </span>
                        )}
                      </div>
                      <p className="font-body text-body-md text-on-surface-variant">{site.address}</p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-on-surface-variant mt-1">
                        {coords && (
                          <span className="font-mono tabular-nums">
                            {coords[1].toFixed(4)}, {coords[0].toFixed(4)}
                          </span>
                        )}
                        {isLocked && (
                          <span className="inline-flex items-center gap-1 text-warning font-label">
                            <span className="material-symbols-outlined text-[14px]">lock</span>
                            Position &amp; secteur figés
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openEdit(site)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-outline-variant bg-surface hover:bg-surface-container-low font-label text-label-md text-on-surface shrink-0"
                    >
                      <span className="material-symbols-outlined text-[16px]">edit</span>
                      <span>Modifier</span>
                    </button>
                  </article>
                );
              })
            )}
          </div>

          {/* Carte globale des sites */}
          <aside className="lg:col-span-5 bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
            <header className="px-5 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 className="font-title text-title-md text-on-surface">Carte de vos sites</h2>
              <span className="font-mono text-mono-sm text-on-surface-variant">{sites.length} site(s)</span>
            </header>
            <MapView center={defaultCenter} zoom={11} markers={mapMarkers} heightClass="h-80" />
          </aside>
        </div>
      )}

      {modalOpen && (
        <SiteFormModal
          initialSite={editingSite}
          isLocked={editingSite ? lockedSiteIds.includes(editingSite._id) : false}
          activeSecteurs={activeSecteurs}
          onSave={handleSaveSite}
          onClose={() => setModalOpen(false)}
        />
      )}
    </Layout>
  );
}
