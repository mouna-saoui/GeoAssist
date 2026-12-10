import { useState } from 'react';
import MapView from '../common/MapView';

export default function SiteFormModal({
  initialSite,
  isLocked,
  activeSecteurs,
  onSave,
  onClose,
}) {
  const [name, setName] = useState(initialSite?.name || '');
  const [address, setAddress] = useState(initialSite?.address || '');
  const [secteurId, setSecteurId] = useState(
    initialSite?.secteur?._id || activeSecteurs[0]?._id || ''
  );
  // GeoJSON [longitude, latitude]
  const [coordinates, setCoordinates] = useState(
    initialSite?.location?.coordinates?.length === 2
      ? initialSite.location.coordinates
      : [-7.5898, 33.5731]
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const isEdit = Boolean(initialSite);
  const [lng, lat] = coordinates;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!name.trim() || !address.trim()) {
      setError('Le nom et l’adresse du site sont requis.');
      return;
    }

    if (!isEdit && !secteurId) {
      setError('Veuillez sélectionner un secteur actif.');
      return;
    }

    setSaving(true);
    try {
      if (isEdit && isLocked) {
        await onSave({ name: name.trim(), address: address.trim() });
      } else {
        await onSave({
          name: name.trim(),
          address: address.trim(),
          secteurId,
          location: {
            type: 'Point',
            coordinates: [Number(lng), Number(lat)],
          },
        });
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Erreur lors de l’enregistrement du site.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-primary/40 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-surface border border-outline-variant rounded-md shadow-lg p-6 w-full max-w-2xl text-on-surface my-8">
        <header className="flex items-start justify-between gap-4 mb-4 pb-3 border-b border-outline-variant">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              {isEdit ? 'Modifier le site' : 'Nouveau site'}
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
              {isEdit && isLocked
                ? 'Ce site possède déjà un signalement : seuls le nom et l’adresse restent modifiables.'
                : 'Cliquez sur la carte pour positionner le site (coordonnées GeoJSON).'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </header>

        {error && (
          <div className="mb-4 rounded bg-danger-container border border-danger/30 p-3 text-on-danger-container font-body text-body-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Nom du site *</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex. Immeuble Maarif"
                className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-md text-on-surface focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Secteur *</span>
              {isEdit && isLocked ? (
                <input
                  type="text"
                  disabled
                  value={initialSite.secteur?.label || 'Secteur figé'}
                  className="px-3 py-2 rounded bg-surface-container text-on-surface-variant border border-outline-variant text-body-md cursor-not-allowed"
                />
              ) : (
                <select
                  value={secteurId}
                  onChange={(e) => setSecteurId(e.target.value)}
                  required
                  className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-md text-on-surface focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none"
                >
                  {activeSecteurs.length === 0 && (
                    <option value="">Aucun secteur actif</option>
                  )}
                  {activeSecteurs.map((sec) => (
                    <option key={sec._id} value={sec._id}>
                      {sec.label} ({sec.code})
                    </option>
                  ))}
                </select>
              )}
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Adresse complète *</span>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Ex. 14 Rue de la Logistique, Casablanca"
              className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-md text-on-surface focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none"
            />
          </label>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface">
                Localisation GPS {isEdit && isLocked ? '(figée)' : '(cliquez sur la carte)'}
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                Lat: {lat.toFixed(4)}, Lng: {lng.toFixed(4)}
              </span>
            </div>
            <div className="rounded overflow-hidden border border-outline-variant">
              <MapView
                center={[lat, lng]}
                zoom={12}
                selectable={!(isEdit && isLocked)}
                onSelectLocation={(coords) => setCoordinates(coords)}
                heightClass="h-56"
                markers={[
                  {
                    id: 'selected-site',
                    lat,
                    lng,
                    label: name || 'Position du site',
                    color: '#172B4D',
                  },
                ]}
              />
            </div>
          </div>

          <footer className="flex items-center justify-end gap-3 pt-3 border-t border-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low font-label text-label-lg"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded bg-secondary text-on-secondary hover:bg-primary disabled:opacity-60 font-label text-label-lg"
            >
              {saving ? 'Enregistrement...' : isEdit ? 'Mettre à jour' : 'Créer le site'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
