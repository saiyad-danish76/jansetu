"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import { DEFAULT_CENTER } from "@/lib/constants";

const esc = (s) =>
  String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// points: [{ lat, lng, color, title, sub, href, shape: "square" | undefined }]
// picked: { lat, lng } -> shows an orange marker. onPick(lat, lng) is called when the map is tapped.
export default function MapView({ points = [], center = DEFAULT_CENTER, zoom = 12, height = 320, onPick, picked }) {
  const el = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);
  const pickMarker = useRef(null);
  const LRef = useRef(null);
  const latest = useRef({ points, picked, onPick });
  latest.current = { points, picked, onPick };

  function draw() {
    const L = LRef.current;
    const m = map.current;
    if (!L || !m) return;
    layer.current.clearLayers();
    latest.current.points.forEach((p) => {
      let mk;
      if (p.shape === "square") {
        mk = L.marker([p.lat, p.lng], {
          icon: L.divIcon({
            className: "",
            html: `<div class="sq" style="background:${p.color}"></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8],
          }),
        });
      } else {
        mk = L.circleMarker([p.lat, p.lng], { radius: 9, color: "#fff", weight: 2, fillColor: p.color, fillOpacity: 0.95 });
      }
      const link = p.href ? `<br/><a href="${esc(p.href)}">View details</a>` : "";
      mk.bindPopup(`<b>${esc(p.title)}</b><br/>${esc(p.sub || "")}${link}`);
      mk.addTo(layer.current);
    });
    if (pickMarker.current) {
      pickMarker.current.remove();
      pickMarker.current = null;
    }
    const pk = latest.current.picked;
    if (pk) {
      pickMarker.current = L.circleMarker([pk.lat, pk.lng], {
        radius: 11,
        color: "#fff",
        weight: 3,
        fillColor: "#E07A1F",
        fillOpacity: 1,
      }).addTo(m);
    }
  }

  useEffect(() => {
    let dead = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (dead || !el.current || map.current) return;
      LRef.current = L;
      const m = L.map(el.current).setView(center, zoom);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(m);
      layer.current = L.layerGroup().addTo(m);
      m.on("click", (e) => {
        if (latest.current.onPick) latest.current.onPick(e.latlng.lat, e.latlng.lng);
      });
      map.current = m;
      draw();
    })();
    return () => {
      dead = true;
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
      pickMarker.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, picked]);

  useEffect(() => {
    if (map.current && picked) {
      map.current.setView([picked.lat, picked.lng], Math.max(map.current.getZoom(), 16));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picked && picked.lat, picked && picked.lng]);

  return <div ref={el} className="map-box" style={{ height }} />;
}
