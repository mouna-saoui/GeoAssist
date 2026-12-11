import { useState } from 'react';
import MapView from '../common/MapView';

export default function PositionModal({ currentLocation, onSave, onClose }) {
  // GeoJSON [longitude, latitude]
  const [coordinates, setCoordinates] = useState(
    currentLocation?.coordinates?.length === 2
      ? currentLocation.coordinates
      : [-7.5898, 33.5731]
  );
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [saving, setSaving] = useState(false);

  const [lng, lat] = coordinates;

  function handleBrowserGeolocation() {
    if (!navigator.geolocation) {
      setGeoError('La géolocalisation n’est pas supportée par votre navigateur. Cliquez sur la carte.');
      return;
    }

    setGeoLoading(true);
    setGeoError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoordinates([
          Number(pos.coords.longitude.toFixed(6)),
          Number(pos.coords.latitude.toFixed(6)),
        ]);
        setGeoLoading(false);
      },
      () => {
        setGeoError(
          'Autorisation GPS refusée ou position indisponible. Sélectionnez votre position manuellement sur la carte.'
        );
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setGeoError('');
    try {
      await onSave({
        type: 'Point',
        coordinates: [Number(lng), Number(lat)],
      });
      onClose();
    } catch (err) {
      setGeoError(err.message || 'Impossible d’enregistrer la position.');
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
      <div className="bg-surface border border-outline-variant rounded-md shadow-lg p-6 w-full max-w-xl text-on-surface my-8">
        <header className="flex items-start justify-between gap-4 mb-4 pb-3 border-b border-outline-variant">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              Mettre à jour ma position GPS
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
              Utilisez le GPS du navigateur ou cliquez directement sur la carte.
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

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBrowserGeolocation}
              disabled={geoLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-accent text-on-primary hover:bg-accent-dark disabled:opacity-60 font-label text-label-md transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">my_location</span>
              <span>{geoLoading ? 'Localisation...' : 'Utiliser ma position GPS'}</span>
            </button>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              Lat: {lat.toFixed(4)}, Lng: {lng.toFixed(4)}
            </span>
          </div>

          {geoError && (
            <div className="rounded bg-warning-container border border-warning/30 p-3 text-on-warning-container font-body text-body-sm">
              {geoError}
            </div>
          )}

          <div className="rounded overflow-hidden border border-outline-variant">
            <MapView
              center={[lat, lng]}
              zoom={13}
              selectable={true}
              onSelectLocation={(coords) => setCoordinates(coords)}
              heightClass="h-64"
              markers={[
                {
                  id: 'tech-pos',
                  lat,
                  lng,
                  label: 'Votre position sélectionnée',
                  color: '#0D9488',
                },
              ]}
            />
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
              {saving ? 'Enregistrement...' : 'Enregistrer la position'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
