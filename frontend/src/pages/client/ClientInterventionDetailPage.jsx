import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import InterventionJournal from '../../components/common/InterventionJournal';
import Layout from '../../components/common/Layout';
import MapView from '../../components/common/MapView';
import StatusBadge from '../../components/common/StatusBadge';
import { addInterventionNote, getInterventionById } from '../../services/interventionService';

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

export default function ClientInterventionDetailPage() {
  const { id } = useParams();
  const [intervention, setIntervention] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function reloadIntervention() {
    const data = await getInterventionById(id);
    setIntervention(data);
  }

  useEffect(() => {
    getInterventionById(id)
      .then((data) => {
        setIntervention(data);
        setError('');
      })
      .catch((err) => {
        setError(err.message || "Impossible de charger le détail de l'intervention.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  async function handleAddNote(text) {
    await addInterventionNote(id, text);
    await reloadIntervention();
  }

  const coords = intervention?.location?.coordinates || intervention?.site?.location?.coordinates;

  return (
    <Layout breadcrumb={intervention ? intervention.title : 'Détail'}>
      {loading ? (
        <div className="py-12 text-center text-on-surface-variant font-body text-body-md">
          Chargement de l&apos;intervention...
        </div>
      ) : error ? (
        <div className="rounded bg-danger-container border border-danger/30 p-4 text-on-danger-container font-body text-body-md">
          {error}
        </div>
      ) : (
        <>
          {/* En-tête contextuel */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Link
                to="/client/interventions"
                aria-label="Retour"
                className="w-9 h-9 rounded border border-outline-variant bg-surface flex items-center justify-center text-on-surface hover:bg-surface-container shrink-0 mt-0.5"
              >
                <span className="material-symbols-outlined text-[20px]">arrow_back</span>
              </Link>
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="font-headline text-headline-lg text-on-surface">
                    {intervention.title}
                  </h1>
                  <StatusBadge status={intervention.status} />
                </div>
                <p className="font-mono text-mono-sm text-on-surface-variant mt-1 tabular-nums">
                  Créée le {formatDateTime(intervention.createdAt)}
                  {intervention.closedAt && ` • Clôturée le ${formatDateTime(intervention.closedAt)}`}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Colonne gauche : Informations + Journal */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <section className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
                <h2 className="font-title text-title-lg text-on-surface border-b border-outline-variant pb-3">
                  Informations de l&apos;intervention
                </h2>
                <p className="font-body text-body-md text-on-surface text-pretty whitespace-pre-wrap">
                  {intervention.description || 'Aucune description fournie.'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-outline-variant">
                  <div>
                    <span className="font-label text-label-sm text-on-surface-variant">Site</span>
                    <p className="font-title text-title-sm text-on-surface mt-0.5">
                      {intervention.site?.name || '—'}
                    </p>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-on-surface-variant">Secteur</span>
                    <p className="font-body text-body-md text-on-surface mt-0.5">
                      {intervention.secteur?.label || '—'}
                    </p>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-on-surface-variant">Adresse</span>
                    <p className="font-body text-body-sm text-on-surface mt-0.5">
                      {intervention.site?.address || '—'}
                    </p>
                  </div>
                </div>
              </section>

              <InterventionJournal intervention={intervention} onAddNote={handleAddNote} />
            </div>

            {/* Colonne droite : Carte + Technicien affecté */}
            <aside className="lg:col-span-5 flex flex-col gap-6">
              <section className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
                <header className="px-5 py-4 border-b border-outline-variant flex items-center justify-between">
                  <h2 className="font-title text-title-md text-on-surface">Localisation du site</h2>
                  {coords && (
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {coords[1].toFixed(4)}, {coords[0].toFixed(4)}
                    </span>
                  )}
                </header>
                {coords && (
                  <MapView
                    center={[coords[1], coords[0]]}
                    zoom={14}
                    heightClass="h-64"
                    markers={[
                      {
                        id: intervention._id,
                        lat: coords[1],
                        lng: coords[0],
                        label: intervention.site?.name || intervention.title,
                        sublabel: intervention.site?.address,
                        color: '#2563EB',
                      },
                    ]}
                  />
                )}
              </section>

              <section className="bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-4">
                <h2 className="font-title text-title-md text-on-surface border-b border-outline-variant pb-3">
                  Technicien affecté
                </h2>
                {intervention.technicien ? (
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-full bg-accent-dark text-on-primary flex items-center justify-center font-title text-title-md shrink-0">
                      {intervention.technicien.name?.slice(0, 2).toUpperCase() || 'TE'}
                    </div>
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-on-surface">
                        {intervention.technicien.name}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {intervention.technicien.email}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="font-body text-body-md text-on-surface-variant">
                    En attente de prise en charge par un technicien disponible.
                  </p>
                )}
              </section>
            </aside>
          </div>
        </>
      )}
    </Layout>
  );
}
