import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import StatusBadge from '../../components/common/StatusBadge';
import { getInterventions } from '../../services/interventionService';
import { getSecteurs } from '../../services/siteService';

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

export default function ClientInterventionsPage() {
  const [interventions, setInterventions] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [secteurFilter, setSecteurFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getSecteurs(false)
      .then((data) => setSecteurs(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    getInterventions({ status: statusFilter, secteur: secteurFilter })
      .then((data) => {
        setInterventions(data);
        setError('');
      })
      .catch((err) => setError(err.message || 'Impossible de charger les interventions.'))
      .finally(() => setLoading(false));
  }, [statusFilter, secteurFilter]);

  function handleStatusChange(e) {
    setLoading(true);
    setStatusFilter(e.target.value);
  }

  function handleSecteurChange(e) {
    setLoading(true);
    setSecteurFilter(e.target.value);
  }

  return (
    <Layout breadcrumb="Mes interventions">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">Mes interventions</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-0.5">
            Consultez et filtrez vos demandes par statut et par secteur.
          </p>
        </div>
        <Link
          to="/client/report"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-secondary text-on-secondary hover:bg-primary font-label text-label-lg shadow-sm transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">add_circle</span>
          <span>Signaler une panne</span>
        </Link>
      </div>

      {/* Filtres */}
      <section className="bg-surface border border-outline-variant rounded-md p-4 shadow-sm flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1 flex-1 min-w-[180px]">
          <span className="font-label text-label-md text-on-surface-variant">Statut</span>
          <select
            value={statusFilter}
            onChange={handleStatusChange}
            className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-md text-on-surface focus:border-secondary focus:ring-2 focus:ring-secondary/20"
          >
            <option value="">Tous les statuts</option>
            <option value="a_prendre_en_charge">À prendre en charge</option>
            <option value="affectee">Affectée</option>
            <option value="en_cours">En cours</option>
            <option value="terminee">Terminée</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 flex-1 min-w-[180px]">
          <span className="font-label text-label-md text-on-surface-variant">Secteur</span>
          <select
            value={secteurFilter}
            onChange={handleSecteurChange}
            className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-md text-on-surface focus:border-secondary focus:ring-2 focus:ring-secondary/20"
          >
            <option value="">Tous les secteurs</option>
            {secteurs.map((sec) => (
              <option key={sec._id} value={sec._id}>
                {sec.label} {!sec.isActive ? '(Inactif)' : ''}
              </option>
            ))}
          </select>
        </label>

        {(statusFilter || secteurFilter) && (
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setStatusFilter('');
              setSecteurFilter('');
            }}
            className="px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low font-label text-label-md"
          >
            Réinitialiser
          </button>
        )}
      </section>

      {error && (
        <div className="rounded bg-danger-container border border-danger/30 p-4 text-on-danger-container font-body text-body-md">
          {error}
        </div>
      )}

      <section className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-on-surface-variant font-body text-body-md">
            Chargement des interventions...
          </div>
        ) : interventions.length === 0 ? (
          <div className="p-8 text-center text-on-surface-variant font-body text-body-md">
            Aucune intervention ne correspond aux critères sélectionnés.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th scope="col" className="px-5 py-3 font-label text-label-md text-on-surface-variant">
                    Intervention
                  </th>
                  <th scope="col" className="px-5 py-3 font-label text-label-md text-on-surface-variant">
                    Site &amp; Secteur
                  </th>
                  <th scope="col" className="px-5 py-3 font-label text-label-md text-on-surface-variant">
                    Technicien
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
                {interventions.map((item) => (
                  <tr key={item._id} className="hover:bg-surface-container-low transition-colors">
                    <td className="px-5 py-3.5">
                      <span className="font-title text-title-sm text-on-surface block">{item.title}</span>
                      <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                        {formatDate(item.createdAt)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-body text-body-md text-on-surface block">
                        {item.site?.name || '—'}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {item.secteur?.label || '—'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-body text-body-sm text-on-surface">
                      {item.technicien ? item.technicien.name : 'Non affecté'}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/client/interventions/${item._id}`}
                        className="font-label text-label-md text-secondary hover:underline"
                      >
                        Détails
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
