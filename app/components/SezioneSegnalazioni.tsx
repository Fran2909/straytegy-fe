"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import SegnalazioneCard from "@/app/components/SegnalazioneCard";
import { Cane, SegnalazioneEnte, StatoSegnalazione } from "@/lib/types";

const FILTRI: { valore: StatoSegnalazione | "tutte"; etichetta: string }[] = [
  { valore: "tutte", etichetta: "Tutte" },
  { valore: "nuova", etichetta: "Nuova" },
  { valore: "in_corso", etichetta: "In corso" },
  { valore: "risolta", etichetta: "Risolta" },
  { valore: "rifiutata", etichetta: "Rifiutata" },
];

interface SezioneSegnalazioniProps {
  segnalazioni: SegnalazioneEnte[];
  cani: Cane[];
  onSegnalazioneAggiornata: (aggiornata: SegnalazioneEnte) => void;
  onCensisciDaQui: (segnalazione: SegnalazioneEnte) => void;
}

export default function SezioneSegnalazioni({
  segnalazioni,
  cani,
  onSegnalazioneAggiornata,
  onCensisciDaQui,
}: SezioneSegnalazioniProps) {
  const [filtroStato, setFiltroStato] = useState<StatoSegnalazione | "tutte">(
    "tutte",
  );

  const segnalazioniFiltrate =
    filtroStato === "tutte"
      ? segnalazioni
      : segnalazioni.filter((s) => s.stato_lavorazione === filtroStato);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {FILTRI.map((f) => (
          <Button
            key={f.valore}
            size="sm"
            variant={filtroStato === f.valore ? "default" : "outline"}
            onClick={() => setFiltroStato(f.valore)}
          >
            {f.etichetta}
          </Button>
        ))}
      </div>

      {segnalazioniFiltrate.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            Nessuna segnalazione per il filtro selezionato.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {segnalazioniFiltrate.map((seg) => (
            <SegnalazioneCard
              key={seg.id}
              segnalazione={seg}
              cani={cani}
              onAggiornata={onSegnalazioneAggiornata}
              onCensisciDaQui={onCensisciDaQui}
            />
          ))}
        </div>
      )}
    </div>
  );
}
