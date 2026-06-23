@props(['etablissements' => [], 'height' => '70vh', 'center' => ['lat' => 3.8480, 'lng' => 11.5021], 'zoom' => 12])
@php
    $points = collect($etablissements)->map(function ($e) {
        return [
            'id' => $e->id,
            'nom' => $e->nom,
            'quartier' => $e->quartier,
            'type' => $e->type,
            'lat' => (float) $e->latitude,
            'lng' => (float) $e->longitude,
            'dispo' => $e->lits_disponibles,
            'total' => $e->lits_total,
            'statut' => $e->statut_dispo,
            'url' => route(auth()->check() && auth()->user()->isPatient() ? 'patient.etablissement' : 'etablissement.public', $e),
        ];
    })->values();
@endphp
<div wire:ignore>
    <div id="med-map" style="height: {{ $height }}" class="z-0 w-full overflow-hidden rounded-2xl border border-brand-100 shadow-card"></div>
</div>

@once
    @push('head')
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
              integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="" />
    @endpush
@endonce

@push('scripts')
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
        integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
<script>
    (function () {
        const colors = { ok: '#16A34A', warn: '#D97706', full: '#DC2626' };
        const points = @json($points);

        function pin(color) {
            return L.divIcon({
                className: '',
                html: `<span style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50% 50% 50% 0;background:${color};transform:rotate(-45deg);box-shadow:0 2px 6px rgba(0,0,0,.3);border:2px solid #fff">
                         <span style="transform:rotate(45deg);width:8px;height:8px;border-radius:50%;background:#fff"></span>
                       </span>`,
                iconSize: [30, 30],
                iconAnchor: [15, 30],
                popupAnchor: [0, -28],
            });
        }

        function popupHtml(p) {
            return `<div style="font-family:'Source Sans 3',sans-serif;min-width:180px">
                        <strong style="color:#134E4A;font-size:14px">${p.nom}</strong>
                        <div style="color:#0F766E;font-size:12px;margin:2px 0 6px">${p.quartier ?? ''}</div>
                        <div style="font-weight:600;color:${colors[p.statut]}" data-dispo>${p.dispo} / ${p.total} lits disponibles</div>
                        <a href="${p.url}" style="display:inline-block;margin-top:8px;color:#0369A1;font-weight:600;font-size:13px">Voir l'établissement →</a>
                     </div>`;
        }

        function init() {
            const map = L.map('med-map', { scrollWheelZoom: true })
                .setView([{{ $center['lat'] }}, {{ $center['lng'] }}], {{ $zoom }});
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: '© OpenStreetMap',
            }).addTo(map);

            // Index des marqueurs par établissement, pour la maj temps réel.
            const markers = {};
            points.forEach(function (p) {
                const m = L.marker([p.lat, p.lng], { icon: pin(colors[p.statut] || colors.ok) }).addTo(map);
                m.bindPopup(popupHtml(p));
                markers[p.id] = { marker: m, data: p };
            });

            // ───────── Temps réel : Echo (canal public "disponibilite") ─────────
            // app.js (qui définit window.Echo) est un module différé : il peut se charger
            // APRÈS ce script. On attend donc qu'Echo soit disponible avant de souscrire.
            function whenEcho(cb, tries) {
                tries = tries ?? 50;
                if (window.Echo) { cb(window.Echo); }
                else if (tries > 0) { setTimeout(() => whenEcho(cb, tries - 1), 200); }
            }

            whenEcho(function (Echo) {
                Echo.channel('disponibilite').listen('.lits.maj', function (e) {
                    const entry = markers[e.etablissement_id];
                    if (!entry) return;

                    const statut = e.statut || 'ok';
                    entry.data.dispo = e.lits_disponibles;
                    entry.data.total = e.lits_total;
                    entry.data.statut = statut;

                    // Met à jour la couleur du marqueur + le contenu de la popup.
                    entry.marker.setIcon(pin(colors[statut] || colors.ok));
                    entry.marker.setPopupContent(popupHtml(entry.data));

                    // Animation : on fait pulser le marqueur mis à jour.
                    const el = entry.marker.getElement();
                    if (el) {
                        el.style.transition = 'transform .2s ease';
                        el.style.transformOrigin = 'bottom center';
                        el.animate(
                            [{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }],
                            { duration: 600, easing: 'ease-in-out' }
                        );
                    }

                    window.dispatchEvent(new CustomEvent('lits-maj', { detail: e }));
                });
            });

            // Géolocalisation utilisateur
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(function (pos) {
                    const { latitude, longitude } = pos.coords;
                    L.circleMarker([latitude, longitude], {
                        radius: 8, color: '#0369A1', fillColor: '#0369A1', fillOpacity: 0.9, weight: 3,
                    }).addTo(map).bindPopup('Vous êtes ici');
                }, function () {}, { enableHighAccuracy: true, timeout: 5000 });
            }

            window.dispatchEvent(new Event('med-map-ready'));
        }

        if (window.L) { init(); }
        else { document.addEventListener('DOMContentLoaded', init); }
    })();
</script>
@endpush
