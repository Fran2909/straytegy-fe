"use client";

import { SubmitEvent, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { Cane, SegnalazioneEnte, StatoSegnalazione } from "@/lib/types";

const STATI_SEGNALAZIONE: { valore: StatoSegnalazione; etichetta: string }[] = [
  { valore: "nuova", etichetta: "Nuova" },
  { valore: "in_corso", etichetta: "In corso" },
  { valore: "risolta", etichetta: "Risolta" },
  { valore: "rifiutata", etichetta: "Rifiutata" },
];

const RISCONTRI_RAPIDI = [
  "Era un cane di quartiere già sterilizzato e controllato.",
  "Intervento effettuato sul posto, cane verificato.",
  "Cane non più presente nella zona segnalata.",
];

function varianteStato(
  stato: StatoSegnalazione,
): "default" | "secondary" | "outline" | "destructive" {
  switch (stato) {
    case "nuova":
      return "outline";
    case "in_corso":
      return "secondary";
    case "risolta":
      return "default";
    case "rifiutata":
      return "destructive";
  }
}

interface SegnalazioneCardProps {
  segnalazione: SegnalazioneEnte;
  cani: Cane[];
  onAggiornata: (aggiornata: SegnalazioneEnte) => void;
  onCensisciDaQui: (segnalazione: SegnalazioneEnte) => void;
}

export default function SegnalazioneCard({
  segnalazione,
  cani,
  onAggiornata,
  onCensisciDaQui,
}: SegnalazioneCardProps) {
  const [aperto, setAperto] = useState(false);
  const [stato, setStato] = useState<StatoSegnalazione>(
    segnalazione.stato_lavorazione,
  );
  const [idCane, setIdCane] = useState("");
  const [riscontro, setRiscontro] = useState("");
  const [noteInterne, setNoteInterne] = useState("");
  const [salvataggio, setSalvataggio] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  function apriEditor() {
    setErrore(null);
    setStato(segnalazione.stato_lavorazione);
    setIdCane(
      segnalazione.id_cane !== null ? String(segnalazione.id_cane) : "",
    );
    setRiscontro(segnalazione.riscontro_cittadino ?? "");
    setNoteInterne(segnalazione.note_interne ?? "");
    setAperto(true);
  }

  async function gestisciSalvataggio(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrore(null);
    setSalvataggio(true);

    try {
      const aggiornata = await apiFetch<SegnalazioneEnte>(
        `/segnalazioni/${segnalazione.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            stato_lavorazione: stato,
            id_cane: idCane === "" ? null : Number(idCane),
            riscontro_cittadino: riscontro.trim() || null,
            note_interne: noteInterne.trim() || null,
          }),
        },
      );
      onAggiornata(aggiornata);
      setAperto(false);
    } catch (err: unknown) {
      setErrore(
        err instanceof Error
          ? err.message
          : "Errore aggiornamento segnalazione",
      );
    } finally {
      setSalvataggio(false);
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge variant={varianteStato(segnalazione.stato_lavorazione)}>
              {segnalazione.stato_lavorazione}
            </Badge>
            <span className="text-xs font-medium">
              #{segnalazione.id} · Urgenza {segnalazione.livello_urgenza}/5
            </span>
          </div>
          <span className="text-xs text-muted-foreground">
            Utente #{segnalazione.id_utente}
          </span>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 text-sm">
        <p className="font-medium capitalize">
          Taglia {segnalazione.taglia} · Pelo {segnalazione.pelo} ·{" "}
          {segnalazione.colore}
        </p>

        {segnalazione.descrizione_somatica && (
          <p className="text-muted-foreground">
            {segnalazione.descrizione_somatica}
          </p>
        )}

        <p className="text-xs text-muted-foreground">
          {segnalazione.indirizzo_manuale
            ? `Indirizzo: ${segnalazione.indirizzo_manuale}`
            : `GPS: ${segnalazione.lat}, ${segnalazione.lon}`}
        </p>

        {segnalazione.id_cane !== null && (
          <Badge variant="secondary">
            Collegata a Cane #{segnalazione.id_cane}
          </Badge>
        )}

        {segnalazione.riscontro_cittadino && (
          <p className="rounded-md border bg-muted/40 p-2 text-xs">
            <span className="font-semibold">Esito: </span>
            {segnalazione.riscontro_cittadino}
          </p>
        )}

        {segnalazione.note_interne && (
          <p className="rounded-md border bg-muted/40 p-2 text-xs">
            <span className="font-semibold">Note interne: </span>
            {segnalazione.note_interne}
          </p>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          <Button size="sm" variant="outline" onClick={apriEditor}>
            Processa / Aggiorna
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onCensisciDaQui(segnalazione)}
          >
            Censisci nuovo cane da qui
          </Button>
        </div>

        {aperto && (
          <form
            onSubmit={gestisciSalvataggio}
            className="mt-3 space-y-3 border-t pt-3"
          >
            <div className="space-y-1.5">
              <Label>Stato lavorazione</Label>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {STATI_SEGNALAZIONE.map((opz) => (
                  <Button
                    key={opz.valore}
                    type="button"
                    size="sm"
                    variant={stato === opz.valore ? "default" : "outline"}
                    onClick={() => setStato(opz.valore)}
                  >
                    {opz.etichetta}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`cane-${segnalazione.id}`}>
                Collega a cane censito
              </Label>
              <select
                id={`cane-${segnalazione.id}`}
                value={idCane}
                onChange={(e) => setIdCane(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
              >
                <option value="">Nessun cane collegato</option>
                {cani.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    #{c.id} · {c.codice_microchip} ({c.stato_attuale})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`riscontro-${segnalazione.id}`}>
                Riscontro visibile al cittadino
              </Label>
              <div className="flex flex-wrap gap-1">
                {RISCONTRI_RAPIDI.map((frase) => (
                  <Button
                    key={frase}
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setRiscontro(frase)}
                  >
                    {frase.slice(0, 26)}...
                  </Button>
                ))}
              </div>
              <Input
                id={`riscontro-${segnalazione.id}`}
                value={riscontro}
                onChange={(e) => setRiscontro(e.target.value)}
                placeholder="Es. Era un cane di quartiere già controllato"
                maxLength={500}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`note-${segnalazione.id}`}>Note interne</Label>
              <Textarea
                id={`note-${segnalazione.id}`}
                value={noteInterne}
                onChange={(e) => setNoteInterne(e.target.value)}
                maxLength={1000}
              />
            </div>

            {errore && (
              <Alert variant="destructive">
                <AlertDescription>{errore}</AlertDescription>
              </Alert>
            )}

            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={salvataggio}>
                {salvataggio ? "Salvataggio..." : "Salva"}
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
