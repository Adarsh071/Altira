import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const pinIcon = L.divIcon({
  className: 'altira-map-pin',
  html: `<div style="width:28px;height:28px;display:flex;align-items:center;justify-content:center;background:#000;color:#fff;border-radius:9999px;border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.35);">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
  </div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

export default function LocationMap({ latitude, longitude, onPickLocation }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onPickRef = useRef(onPickLocation);
  onPickRef.current = onPickLocation;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const hasCoords = latitude != null && longitude != null;
    const center = hasCoords ? [latitude, longitude] : [20.5937, 78.9629];
    const zoom = hasCoords ? 16 : 5;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    map.on('click', (e) => {
      onPickRef.current?.(e.latlng.lat, e.latlng.lng);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const map = mapRef.current;
    if (!map || latitude == null || longitude == null) return;

    const pos = [latitude, longitude];
    if (!markerRef.current) {
      const marker = L.marker(pos, { icon: pinIcon, draggable: true }).addTo(map);
      marker.on('dragend', () => {
        const ll = marker.getLatLng();
        onPickRef.current?.(ll.lat, ll.lng);
      });
      markerRef.current = marker;
    } else {
      markerRef.current.setLatLng(pos);
    }
    map.setView(pos, Math.max(map.getZoom(), 16), { animate: true });
  }, [latitude, longitude]);

  return (
    <div className="overflow-hidden rounded-md border border-neutral-300">
      <div ref={containerRef} className="h-[220px] w-full z-0" />
      <p className="bg-mist px-3 py-1.5 text-[11px] text-neutral-600">
        Tap on the map or drag the pin to adjust your exact delivery location.
      </p>
    </div>
  );
}
