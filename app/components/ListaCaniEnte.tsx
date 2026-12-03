"use client";

import { SubmitEvent, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { Cane, StatoCane } from "@/lib/types";

const STATI_CANE: { valore: StatoCane; etichetta: string }[] = [
  { valore: "censito", etichetta: "Censito" },
  { valore: "cane_quartiere", etichetta: "Cane di quartiere" },
  { valore: "non_piu_randagio", etichetta: "Non più randagio" },
];

function CaneCard({
  cane,
  ultimoPuntoMappa,
  onAggiornato,
}: {
  cane: Cane;
  ultimoPuntoMappa: { lat: number; lon: number } | null;
  onAggiornato: (aggiornato: Cane) => void;
}) {
  const [aperto, setAperto] = useState(false);
  const [stato, setStato] = useState<StatoCane>(cane.stato_attuale);
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");
  const [note, setNote] = useState("");
  const [inCorso, setInCorso] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  function apriEditor() {
    setErrore(null);
    setStato(cane.stato_attuale);
    setLat(String(cane.lat));
    setLon(String(cane.lon));
    setNote(cane.note_sanitarie ?? "");
    setAperto(true);
  }

  async function gestisciSalvataggio(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrore(null);

    const latNum = Number(lat);
    const lonNum = Number(lon);
    if (!Number.isFinite(latNum) || !Number.isFinite(lonNum)) {
      setErrore("Coordinate non valide.");
      return;
    }

    setInCorso(true);
    try {
      const aggiornato = await apiFetch<Cane>(`/cani/${cane.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          stato_attuale: stato,
          lat: latNum,
          lon: lonNum,
          note_sanitarie: note.trim() || null,
        }),
      });
      onAggiornato(aggiornato);
      setAperto(false);
    } catch (err: unknown) {
      setErrore(
        err instanceof Error ? err.message : "Errore aggiornamento cane",
      );
    } finally {
      setInCorso(false);
    }
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base">
            Cane #{cane.id} · {cane.codice_microchip}
          </CardTitle>
          <Badge variant="secondary">{cane.stato_attuale}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p>{cane.descrizione}</p>
        {cane.note_sanitarie && (
          <p className="text-xs text-muted-foreground">
            Note sanitarie: {cane.note_sanitarie}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          Ultima posizione: {cane.lat}, {cane.lon} · Ultimo ente #{cane.id_ente}
        </p>

        <Button size="sm" variant="outline" onClick={apriEditor}>
          Aggiorna stato / posizione
        </Button>

        {aperto && (
          <form
            onSubmit={gestisciSalvataggio}
            className="mt-3 space-y-3 border-t pt-3"
          >
            <div className="grid grid-cols-3 gap-1.5">
              {STATI_CANE.map((st) => (
                <Button
                  key={st.valore}
                  type="button"
                  size="sm"
                  variant={stato === st.valore ? "default" : "outline"}
                  onClick={() => setStato(st.valore)}
                >
                  {st.etichetta}
                </Button>
              ))}
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  placeholder="Latitudine"
                  required
                />
                <Input
                  value={lon}
                  onChange={(e) => setLon(e.target.value)}
                  placeholder="Longitudine"
                  required
                />
              </div>
              {ultimoPuntoMappa && (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setLat(String(ultimoPuntoMappa.lat));
                    setLon(String(ultimoPuntoMappa.lon));
                  }}
                >
                  Usa ultimo punto cliccato sulla mappa
                </Button>
              )}
            </div>

            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Note sanitarie"
            />

            {errore && (
              <Alert variant="destructive">
                <AlertDescription>{errore}</AlertDescription>
              </Alert>
            )}

            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={inCorso}>
                {inCorso ? "Salvataggio..." : "Salva"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setAperto(false)}
              >
                Annulla
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

interface ListaCaniEnteProps {
  cani: Cane[];
  ultimoPuntoMappa: { lat: number; lon: number } | null;
  onCaneAggiornato: (aggiornato: Cane) => void;
}

export default function ListaCaniEnte({
  cani,
  ultimoPuntoMappa,
  onCaneAggiornato,
}: ListaCaniEnteProps) {
  if (cani.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          Nessun cane ancora censito.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {cani.map((c) => (
        <CaneCard
          key={c.id}
          cane={c}
          ultimoPuntoMappa={ultimoPuntoMappa}
          onAggiornato={onCaneAggiornato}
        />
      ))}
    </div>
  );
}
