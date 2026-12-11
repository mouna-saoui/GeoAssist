import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import StatusBadge from '../../components/common/StatusBadge';
import { getInterventions } from '../../services/interventionService';

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function TechnicianMissionsPage() {
  const [missions, setMissions] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getInterventions({ status: statusFilter })
      .then((data) => {
        setMissions(data);
        setError('');
      })
      .catch((err) => setError(err.message || 'Impossible de charger vos missions.'))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  function handleStatusChange(e) {
    setLoading(true);
    setStatusFilter(e.target.value);
  }

  return (
    <Layout breadcrumb="Mes missions">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">Mes missions</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-0.5">
            Consultez votre mission active et l&apos;historique de vos interventions.
          </p>
        </div>
        <Link
          to="/tech/nearby"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-secondary text-on-secondary hover:bg-primary font-label text-label-lg shadow-sm transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">travel_explore</span>
          <span>Trouver à proximité</span>
        </Link>
      </div>

      <section className="bg-surface border border-outline-variant rounded-md p-4 shadow-sm flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1 min-w-[200px]">
          <span className="font-label text-label-md text-on-surface-variant">Filtrer par statut</span>
          <select
            value={statusFilter}
            onChange={handleStatusChange}
            className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-md text-on-surface focus:border-secondary focus:ring-2 focus:ring-secondary/20"
          >
            <option value="">Toutes mes missions</option>
            <option value="affectee">Affectée</option>
            <option value="en_cours">En cours</option>
            <option value="terminee">Terminée</option>
          </select>
        </label>
      </section>

      {error && (
        <div className="rounded bg-danger-container border border-danger/30 p-4 text-on-danger-container font-body text-body-md">
          {error}
        </div>
      )}

      <section className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-on-surface-variant font-body text-body-md">
            Chargement des missions...
          </div>
        ) : missions.length === 0 ? (
          <div className="p-8 text-center text-on-surface-variant font-body text-body-md">
            Aucune mission trouvée.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th scope="col" className="px-5 py-3 font-label text-label-md text-on-surface-variant">
                    Mission
                  </th>
                  <th scope="col" className="px-5 py-3 font-label text-label-md text-on-surface-variant">
                    Site &amp; Secteur
                  </th>
                  <th scope="col" className="px-5 py-3 font-label text-label-md text-on-surface-variant">
                    Client
                  </th>
                  <th scope="col" className="px-5 py-3 font-label text-label-md text-on-surface-variant">
                    Statut
                  </th>
                  <th scope="col" className="px-5 py-3 font-label text-label-md text-on-surface-variant text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {missions.map((m) => (
                  <tr key={m._id} className="hover:bg-surface-container-low transition-colors">
                    <td className="px-5 py-3.5">
                      <span className="font-title text-title-sm text-on-surface block">{m.title}</span>
                      <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                        {formatDate(m.createdAt)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-body text-body-md text-on-surface block">
                        {m.site?.name || '—'}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {m.secteur?.label || '—'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-body text-body-sm text-on-surface">
                      {m.client?.name || '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={m.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/tech/missions/${m._id}`}
                        className="font-label text-label-md text-secondary hover:underline"
                      >
                        Ouvrir
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </Layout>
  );
}
