import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { Navigation, Loader2 } from 'lucide-react';
import { distanceKm } from '../../hooks/useGeoloc';

const YAOUNDE = [3.848, 11.502];

// Couleur du marqueur selon la disponibilité.
function tone(litsDisponibles, litsTotal) {
  if (litsTotal === 0 || litsDisponibles === 0) return '#DC2626'; // plein
  if (litsDisponibles / litsTotal < 0.25) return '#D97706'; // tendu
  return '#16A34A'; // dispo
}

// Marqueur "pin" coloré (divIcon — pas d'image, évite le bug d'icône Leaflet).
function pinIcon(color) {
  return L.divIcon({
    className: '',
    html: `<div style="position:relative">
      <svg width="30" height="40" viewBox="0 0 30 40" xmlns="http://www.w3.org/2000/svg">
        <path d="M15 0C6.7 0 0 6.7 0 15c0 10 15 25 15 25s15-15 15-25C30 6.7 23.3 0 15 0z" fill="${color}"/>
        <circle cx="15" cy="15" r="6" fill="white"/>
      </svg></div>`,
    iconSize: [30, 40],
    iconAnchor: [15, 40],
    popupAnchor: [0, -38],
  });
}

const userIcon = L.divIcon({
  className: '',
  html: `<div style="width:18px;height:18px;border-radius:50%;background:#0369A1;border:3px solid white;box-shadow:0 0 0 3px rgba(3,105,161,.3)"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

// Ajuste la vue pour englober tous les points.
function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) map.setView(points[0], 14);
    else map.fitBounds(points, { padding: [50, 50] });
  }, [points, map]);
  return null;
}

export default function HospitalMap({ etablissements, userPos, detailPath }) {
  const [route, setRoute] = useState(null); // { coords, distance, duration, id }
  const [loadingRoute, setLoadingRoute] = useState(null);

  const points = etablissements.map((e) => [e.latitude, e.longitude]);
  if (userPos) points.push([userPos.lat, userPos.lng]);

  async function tracerItineraire(e) {
    if (!userPos) return;
    setLoadingRoute(e.id);
    setRoute(null);
    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${userPos.lng},${userPos.lat};${e.longitude},${e.latitude}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      const data = await res.json();
      const r = data.routes?.[0];
      if (r) {
        setRoute({
          id: e.id,
          coords: r.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
          distance: r.distance / 1000,
          duration: r.duration / 60,
        });
      } else {
        throw new Error('no route');
      }
    } catch {
      // Repli : ligne droite + distance Haversine.
      setRoute({
        id: e.id,
        coords: [[userPos.lat, userPos.lng], [e.latitude, e.longitude]],
        distance: distanceKm(userPos, { lat: e.latitude, lng: e.longitude }),
        duration: null,
      });
    } finally {
      setLoadingRoute(null);
    }
  }

  const cible = route ? etablissements.find((e) => e.id === route.id) : null;

  return (
   <div className="relative h-full w-full">
    {route && (
      <div className="absolute right-3 top-3 z-[1000] flex items-center gap-3 rounded-xl bg-surface/95 px-4 py-2 shadow-card ring-1 ring-line backdrop-blur">
        <Navigation className="h-4 w-4 text-accent" aria-hidden="true" />
        <div className="text-sm">
          <p className="font-semibold text-primary-800">{cible?.nom}</p>
          <p className="text-xs text-primary-600">
            {route.distance.toFixed(1)} km
            {route.duration != null ? ` · ~${Math.round(route.duration)} min en voiture` : ' (à vol d’oiseau)'}
          </p>
        </div>
        <button type="button" onClick={() => setRoute(null)} className="text-xs font-medium text-primary-500 hover:text-primary-700">
          Effacer
        </button>
      </div>
    )}
    <MapContainer center={YAOUNDE} zoom={12} className="h-full w-full" scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds points={points} />

      {userPos && (
        <Marker position={[userPos.lat, userPos.lng]} icon={userIcon}>
          <Popup>Vous êtes ici</Popup>
        </Marker>
      )}

      {etablissements.map((e) => {
        const dist = userPos ? distanceKm(userPos, { lat: e.latitude, lng: e.longitude }) : null;
        return (
          <Marker key={e.id} position={[e.latitude, e.longitude]} icon={pinIcon(tone(e.litsDisponibles, e.litsTotal))}>
            <Popup>
              <div className="min-w-44">
                <p className="text-sm font-bold text-primary-800">{e.nom}</p>
                <p className="text-xs text-primary-600">{e.quartier || e.adresse}</p>
                <p className="mt-1 text-xs">
                  <span className="font-semibold" style={{ color: tone(e.litsDisponibles, e.litsTotal) }}>
                    {e.litsDisponibles}/{e.litsTotal} lits
                  </span>
                  {dist != null && <span className="text-primary-500"> · {dist.toFixed(1)} km</span>}
                </p>
                <div className="mt-2 flex flex-col gap-1.5">
                  {userPos && (
                    <button
                      type="button"
                      onClick={() => tracerItineraire(e)}
                      className="inline-flex items-center justify-center gap-1 rounded-lg bg-accent px-2 py-1 text-xs font-semibold text-white"
                    >
                      {loadingRoute === e.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Navigation className="h-3 w-3" />}
                      Itinéraire
                    </button>
                  )}
                  {detailPath && (
                    <Link to={detailPath(e.id)} className="text-center text-xs font-semibold text-accent hover:underline">
                      Voir les disponibilités
                    </Link>
                  )}
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}

      {route && (
        <Polyline positions={route.coords} pathOptions={{ color: '#0369A1', weight: 5, opacity: 0.7 }} />
      )}
    </MapContainer>
   </div>
  );
}
