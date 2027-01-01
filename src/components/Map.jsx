import { useEffect, useRef } from "react";
import L from "leaflet";

export default function Map({ points, route, dark = false, focusAt = null, height = "h-[400px]" }) {
  const el = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);

  useEffect(() => {
    const m = L.map(el.current, { scrollWheelZoom: false, zoomControl: true });
    mapRef.current = m;
    layerRef.current = L.layerGroup().addTo(m);
    return () => {
      m.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const m = mapRef.current;
    if (!m) return;
    if (m._tileLayer) m.removeLayer(m._tileLayer);
    const url = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
    m._tileLayer = L.tileLayer(url, {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(m);
  }, [dark]);

  useEffect(() => {
    const m = mapRef.current;
    const g = layerRef.current;
    if (!m || !g || !points?.length) return;
    g.clearLayers();

    if (route && points.length > 1) {
      L.polyline(
        points.map((p) => p.at),
        { color: "#F59E0B", weight: 8, opacity: 0.2, lineCap: "round" }
      ).addTo(g);
      L.polyline(
        points.map((p) => p.at),
        { color: "#F59E0B", weight: 3, dashArray: "8 8", opacity: 0.95 }
      ).addTo(g);
    }

    const showPulse = points.length <= 15;
    points.forEach((p) => {
      const icon = L.divIcon({
        className: "bg-transparent",
        html: `<div class="ceylon-pin" style="width:24px;height:24px;">
          ${p.pulse && showPulse ? `<span class="ceylon-pin-ring" style="background:${p.color};"></span>` : ""}
          <span class="ceylon-pin-dot" style="background:${p.color};"></span>
        </div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      L.marker(p.at, { icon }).bindPopup(p.label).addTo(g);
    });

    if (!focusAt) {
      m.fitBounds(
        points.map((p) => p.at),
        { padding: [36, 36], maxZoom: 10, animate: true }
      );
    }
  }, [points, route, focusAt]);

  useEffect(() => {
    const m = mapRef.current;
    if (!m || !focusAt) return;
    m.flyTo(focusAt, 9, { duration: 1.0 });
  }, [focusAt]);

  return (
    <div
      ref={el}
      className={`${height} w-full overflow-hidden rounded-3xl border border-white/50 shadow-glass dark:border-white/10`}
    />
  );
}
