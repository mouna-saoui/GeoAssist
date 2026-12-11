import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/common/Layout';
import StatusBadge from '../../components/common/StatusBadge';
import { AuthContext } from '../../context/authContext';
import { getInterventions } from '../../services/interventionService';
import { getSecteurs } from '../../services/siteService';
import { getStatsSecteurs } from '../../services/statisticsService';

function formatDuration(minutes) {
  if (minutes === null || minutes === undefined) return 'Non renseigné';
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return `${h} h ${m.toString().padStart(2, '0')}`;
}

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

export default function ClientDashboardPage() {
  const { user } = useContext(AuthContext);

  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [selectedSecteur, setSelectedSecteur] = useState('all');

  const [secteurs, setSecteurs] = useState([]);
  const [stats, setStats] = useState([]);
  const [interventions, setInterventions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getSecteurs(false), getStatsSecteurs('', ''), getInterventions()])
      .then(([secteursData, statsData, interventionsData]) => {
        setSecteurs(secteursData);
        setStats(statsData);
        setInterventions(interventionsData);
      })
      .catch((err) => {
        setError(err.message || 'Impossible de charger les données du tableau de bord.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  async function handleApplyFilters(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const [secteursData, statsData, interventionsData] = await Promise.all([
        getSecteurs(false),
        getStatsSecteurs(dateDebut, dateFin),
        getInterventions(),
      ]);
      setSecteurs(secteursData);
      setStats(statsData);
      setInterventions(interventionsData);
    } catch (err) {
      setError(err.message || 'Impossible de charger les données du tableau de bord.');
    } finally {
      setLoading(false);
    }
  }

  // Filter stats by selected sector if chosen
  const filteredStats =
    selectedSecteur === 'all'
      ? stats
      : stats.filter((s) => s.secteur?.code === selectedSecteur);

  const totalCount = filteredStats.reduce((acc, s) => acc + s.total, 0);
  const completedCount = filteredStats.reduce((acc, s) => acc + s.terminees, 0);
  const openCount = totalCount - completedCount;
  const resolvedPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Weighted average resolution time across filtered sectors that have a delay
  const sectorsWithDelay = filteredStats.filter(
    (s) => s.delaiMoyenMinutes !== null && s.terminees > 0
  );
  const totalTermineesWithDelay = sectorsWithDelay.reduce((acc, s) => acc + s.terminees, 0);
  const avgDelayMinutes =
    totalTermineesWithDelay > 0
      ? sectorsWithDelay.reduce((acc, s) => acc + s.delaiMoyenMinutes * s.terminees, 0) /
        totalTermineesWithDelay
      : null;

  const filteredInterventions =
    selectedSecteur === 'all'
      ? interventions
      : interventions.filter((i) => i.secteur?.code === selectedSecteur);

  const recentInterventions = filteredInterventions.slice(0, 5);

  // Donut SVG math (r = 46 -> circumference = 2 * PI * 46 = 289.03)
  const circumference = 289.03;
  const completedStroke = totalCount > 0 ? (completedCount / totalCount) * circumference : 0;
  const openStroke = circumference - completedStroke;

  return (
    <Layout breadcrumb="Tableau de bord">
      {/* En-tête de page + Actions rapides */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">Tableau de bord Client</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-0.5">
            Suivi de vos sites techniques et de vos demandes d&apos;intervention — {user?.name}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/client/sites"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-container-low font-label text-label-lg transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">domain</span>
            <span>Gérer mes sites</span>
          </Link>
          <Link
            to="/client/report"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-secondary text-on-secondary hover:bg-primary font-label text-label-lg shadow-sm transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_circle</span>
            <span>Signaler une panne</span>
          </Link>
        </div>
      </div>

      {/* Barre de filtres */}
      <form
        onSubmit={handleApplyFilters}
        aria-label="Filtres de statistiques"
        className="bg-surface border border-outline-variant rounded-md p-4 shadow-sm flex flex-wrap items-end gap-4"
      >
        <label className="flex flex-col gap-1 flex-1 min-w-[160px]">
          <span className="font-label text-label-md text-on-surface-variant">Date de début</span>
          <input
            type="date"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
            className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-md text-on-surface focus:border-secondary focus:ring-2 focus:ring-secondary/20"
          />
        </label>
        <label className="flex flex-col gap-1 flex-1 min-w-[160px]">
          <span className="font-label text-label-md text-on-surface-variant">Date de fin</span>
          <input
            type="date"
            value={dateFin}
            onChange={(e) => setDateFin(e.target.value)}
            className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-md text-on-surface focus:border-secondary focus:ring-2 focus:ring-secondary/20"
          />
        </label>
        <label className="flex flex-col gap-1 flex-1 min-w-[180px]">
          <span className="font-label text-label-md text-on-surface-variant">Secteur</span>
          <select
            value={selectedSecteur}
            onChange={(e) => setSelectedSecteur(e.target.value)}
            className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-md text-on-surface focus:border-secondary focus:ring-2 focus:ring-secondary/20"
          >
            <option value="all">Tous les secteurs ({secteurs.length})</option>
            {secteurs.map((sec) => (
              <option key={sec._id} value={sec.code}>
                {sec.label} {!sec.isActive ? '(Inactif)' : ''}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors"
        >
          Appliquer
        </button>
      </form>

      {error && (
        <div className="rounded bg-danger-container border border-danger/30 p-4 text-on-danger-container font-body text-body-md">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-on-surface-variant font-body text-body-md">
          Chargement des statistiques...
        </div>
      ) : (
        <>
          {/* Cartes KPI */}
          <section aria-label="Indicateurs clés" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
            <article className="h-full bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
              <header className="flex items-center justify-between gap-3">
                <h2 className="font-label text-label-md text-on-surface-variant">Total interventions</h2>
                <span className="w-9 h-9 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">analytics</span>
                </span>
              </header>
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-headline text-headline-lg text-on-surface tabular-nums">{totalCount}</p>
                <span className="font-body text-body-sm text-on-surface-variant">Sur la période</span>
              </div>
            </article>

            <article className="h-full bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
              <header className="flex items-center justify-between gap-3">
                <h2 className="font-label text-label-md text-on-surface-variant">Interventions terminées</h2>
                <span className="w-9 h-9 rounded bg-success-container text-on-success-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">task_alt</span>
                </span>
              </header>
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-headline text-headline-lg text-on-surface tabular-nums">{completedCount}</p>
                <span className="font-label text-label-md text-success tabular-nums">{resolvedPct} % résolues</span>
              </div>
            </article>

            <article className="h-full bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
              <header className="flex items-center justify-between gap-3">
                <h2 className="font-label text-label-md text-on-surface-variant">Délai moyen de résolution</h2>
                <span className="w-9 h-9 rounded bg-accent-container text-on-accent-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">schedule</span>
                </span>
              </header>
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-headline text-headline-lg text-on-surface tabular-nums">
                  {formatDuration(avgDelayMinutes)}
                </p>
                <span className="font-body text-body-sm text-on-surface-variant">Création → clôture</span>
              </div>
            </article>

            <article className="h-full bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
              <header className="flex items-center justify-between gap-3">
                <h2 className="font-label text-label-md text-on-surface-variant">Interventions ouvertes</h2>
                <span className="w-9 h-9 rounded bg-warning-container text-on-warning-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">pending_actions</span>
                </span>
              </header>
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-headline text-headline-lg text-on-surface tabular-nums">{openCount}</p>
                <span className="font-body text-body-sm text-on-surface-variant">En attente ou en cours</span>
              </div>
            </article>
          </section>

          {/* Statistiques par secteur + Répartition par état */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <article className="lg:col-span-8 bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-4">
              <header className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-on-surface">Indicateurs par secteur</h2>
                <span className="font-body text-body-sm text-on-surface-variant">
                  {filteredStats.length} secteur{filteredStats.length > 1 ? 's' : ''}
                </span>
              </header>

              {filteredStats.length === 0 ? (
                <p className="font-body text-body-md text-on-surface-variant py-6 text-center">
                  Aucune intervention enregistrée sur cette période.
                </p>
              ) : (
                <div className="flex flex-col gap-4 pt-1">
                  {filteredStats.map((item) => {
                    const pct = totalCount > 0 ? Math.round((item.total / totalCount) * 100) : 0;
                    return (
                      <div key={item.secteur.code} className="flex flex-col gap-1.5">
                        <div className="flex flex-wrap justify-between gap-2 font-body text-body-sm">
                          <span className="text-on-surface font-medium">
                            {item.secteur.label}{' '}
                            {!item.secteur.isActive && (
                              <span className="text-on-surface-variant text-xs">(Inactif)</span>
                            )}
                          </span>
                          <span className="font-mono text-on-surface-variant tabular-nums">
                            {item.total} total • {item.terminees} terminée{item.terminees > 1 ? 's' : ''} •{' '}
                            {item.delaiMoyenMinutes !== null
                              ? `${item.delaiMoyenMinutes} min`
                              : 'Moyenne non renseignée'}
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden">
                          <div
                            className="h-full rounded-full bg-secondary"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </article>

            <article className="lg:col-span-4 bg-surface border border-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-4">
              <header>
                <h2 className="font-title text-title-md text-on-surface">Répartition par état</h2>
              </header>
              <div className="flex items-center justify-center py-2">
                <svg viewBox="0 0 120 120" className="w-32 h-32" role="img" aria-label="Répartition">
                  <circle cx="60" cy="60" r="46" fill="none" stroke="#E2E8F0" strokeWidth="14" />
                  {totalCount > 0 && (
                    <>
                      <circle
                        cx="60"
                        cy="60"
                        r="46"
                        fill="none"
                        stroke="#12883E"
                        strokeWidth="14"
                        strokeDasharray={`${completedStroke} ${circumference}`}
                        transform="rotate(-90 60 60)"
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r="46"
                        fill="none"
                        stroke="#A56A07"
                        strokeWidth="14"
                        strokeDasharray={`${openStroke} ${circumference}`}
                        strokeDashoffset={-completedStroke}
                        transform="rotate(-90 60 60)"
                      />
                    </>
                  )}
                  <text x="60" y="57" textAnchor="middle" className="fill-on-surface font-headline text-[20px] font-bold">
                    {resolvedPct}%
                  </text>
                  <text x="60" y="73" textAnchor="middle" className="fill-on-surface-variant font-body text-[10px]">
                    Clôturées
                  </text>
                </svg>
              </div>
              <div className="flex flex-col gap-2 text-body-sm">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-on-surface">
                    <span className="w-2.5 h-2.5 rounded-full bg-success" />
                    Terminées
                  </span>
                  <span className="font-mono tabular-nums text-on-surface font-medium">{completedCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-on-surface">
                    <span className="w-2.5 h-2.5 rounded-full bg-warning" />
                    Non terminées
                  </span>
                  <span className="font-mono tabular-nums text-on-surface font-medium">{openCount}</span>
                </div>
              </div>
            </article>
          </section>

          {/* Interventions récentes */}
          <section className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
            <header className="px-5 py-4 border-b border-outline-variant flex items-center justify-between gap-4">
              <h2 className="font-title text-title-md text-on-surface">Interventions récentes</h2>
              <Link to="/client/interventions" className="font-label text-label-md text-secondary hover:underline">
                Voir tout
              </Link>
            </header>
            {recentInterventions.length === 0 ? (
              <div className="p-6 text-center text-on-surface-variant font-body text-body-md">
                Aucune intervention trouvée.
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
                        Statut
                      </th>
                      <th scope="col" className="px-5 py-3 font-label text-label-md text-on-surface-variant text-right">
                        Détails
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {recentInterventions.map((item) => (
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
                        <td className="px-5 py-3.5">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Link
                            to={`/client/interventions/${item._id}`}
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
        </>
      )}
    </Layout>
  );
}
