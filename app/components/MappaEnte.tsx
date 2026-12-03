"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef } from "react";
import { Cane, SegnalazioneEnte } from "@/lib/types";

interface MappaEnteProps {
  cani: Cane[];
  segnalazioni: SegnalazioneEnte[];
  onSelezionaPunto?: (lat: number, lon: number) => void;
}

function creaPopupSicuro(titolo: string, righe: string[]): HTMLElement {
  const box = document.createElement("div");
  box.className = "space-y-1 text-xs";

  const strong = document.createElement("p");
  strong.className = "font-semibold";
  strong.textContent = titolo;
  box.appendChild(strong);

  for (const riga of righe) {
    if (!riga) continue;
    const p = document.createElement("p");
    p.textContent = riga;
    box.appendChild(p);
  }
  return box;
}

export default function MappaEnte({
  cani,
  segnalazioni,
  onSelezionaPunto,
}: MappaEnteProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const haCentratoRef = useRef(false);
  const onClickRef = useRef(onSelezionaPunto);

  useEffect(() => {
    onClickRef.current = onSelezionaPunto;
  }, [onSelezionaPunto]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current).setView([45.4642, 9.19], 12);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);

    map.on("click", (ev: L.LeafletMouseEvent) => {
      if (onClickRef.current) {
        onClickRef.current(
          Number(ev.latlng.lat.toFixed(6)),
          Number(ev.latlng.lng.toFixed(6)),
        );
      }
    });

    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      haCentratoRef.current = false;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    const punti: L.LatLngExpression[] = [];

    for (const cane of cani) {
      const pos: L.LatLngExpression = [cane.lat, cane.lon];
      punti.push(pos);

      const marker = L.circleMarker(pos, {
        radius: 8,
        color: "#1d4ed8",
        fillColor: "#3b82f6",
        fillOpacity: 0.85,
        weight: 2,
      });

      marker.bindPopup(
        creaPopupSicuro(`Cane #${cane.id} (${cane.stato_attuale})`, [
          `Microchip: ${cane.codice_microchip}`,
          cane.descrizione,
          cane.note_sanitarie ? `Note: ${cane.note_sanitarie}` : "",
        ]),
      );
      marker.addTo(group);
    }

    for (const seg of segnalazioni) {
      if (seg.lat === null || seg.lon === null) continue;
      const pos: L.LatLngExpression = [seg.lat, seg.lon];
      punti.push(pos);

      const marker = L.circleMarker(pos, {
        radius: 8,
        color: "#c2410c",
        fillColor: "#f97316",
        fillOpacity: 0.85,
        weight: 2,
      });

      marker.bindPopup(
        creaPopupSicuro(`Segnalazione #${seg.id} (${seg.stato_lavorazione})`, [
          `Urgenza: ${seg.livello_urgenza}/5`,
          `Taglia ${seg.taglia}, pelo ${seg.pelo}, ${seg.colore}`,
          seg.descrizione_somatica ?? "",
        ]),
      );
      marker.addTo(group);
    }

    if (!haCentratoRef.current && punti.length > 0) {
      map.fitBounds(L.latLngBounds(punti), { padding: [40, 40], maxZoom: 15 });
      haCentratoRef.current = true;
    }
  }, [cani, segnalazioni]);

  return (
    <div
      ref={containerRef}
      className="relative z-0 isolate h-[380px] w-full overflow-hidden rounded-lg border bg-muted"
    />
  );
}
