import { useEffect } from 'react';
import L from 'leaflet';
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix default Leaflet marker icons for Vite bundling
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function createColoredIcon(bgHex, text = '') {
  return L.divIcon({
    className: 'custom-geoassist-marker',
    html: `<div style="background:${bgHex};color:#fff;width:30px;height:30px;border-radius:9999px;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;">${text}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center.length === 2) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

function ClickHandler({ selectable, onSelectLocation }) {
  useMapEvents({
    click(e) {
      if (selectable && onSelectLocation) {
        // Return GeoJSON order: [longitude, latitude]
        onSelectLocation([
          Number(e.latlng.lng.toFixed(6)),
          Number(e.latlng.lat.toFixed(6)),
        ]);
      }
    },
  });
  return null;
}

export default function MapView({
  center = [33.5731, -7.5898], // Casablanca default [lat, lng] for Leaflet
  zoom = 12,
  markers = [],
  circle = null,
  selectable = false,
  onSelectLocation = null,
  heightClass = 'h-64',
}) {
  return (
    <div className={`w-full ${heightClass} relative overflow-hidden bg-surface-container`}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RecenterMap center={center} />
        <ClickHandler selectable={selectable} onSelectLocation={onSelectLocation} />

        {circle && circle.lat != null && circle.lng != null && (
          <Circle
            center={[circle.lat, circle.lng]}
            radius={circle.radiusMeters}
            pathOptions={{
              color: '#2563EB',
              fillColor: '#2563EB',
              fillOpacity: 0.08,
              weight: 2,
              dashArray: '6 4',
            }}
          />
        )}

        {markers.map((m) => (
          <Marker
            key={m.id}
            position={[m.lat, m.lng]}
            icon={createColoredIcon(m.color || '#2563EB', m.badge || '')}
            eventHandlers={{
              click: () => {
                if (m.onClick) m.onClick();
              },
            }}
          >
            {(m.label || m.sublabel) && (
              <Popup>
                <div className="text-sm">
                  {m.label && <p className="font-semibold text-on-surface">{m.label}</p>}
                  {m.sublabel && <p className="text-on-surface-variant text-xs mt-0.5">{m.sublabel}</p>}
                </div>
              </Popup>
            )}
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
