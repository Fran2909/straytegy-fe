"use client";

import { SubmitEvent, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { Cane, StatoCane } from "@/lib/types";

const STATI_CANE: { valore: StatoCane; etichetta: string }[] = [
  { valore: "censito", etichetta: "Censito" },
  { valore: "cane_quartiere", etichetta: "Cane di quartiere" },
  { valore: "non_piu_randagio", etichetta: "Non più randagio" },
];

interface FormNuovoCaneProps {
  lat: string;
  lon: string;
  descrizione: string;
  onChangeLat: (valore: string) => void;
  onChangeLon: (valore: string) => void;
  onChangeDescrizione: (valore: string) => void;
  onCaneCreato: (nuovo: Cane) => void;
}

export default function FormNuovoCane({
  lat,
  lon,
  descrizione,
  onChangeLat,
  onChangeLon,
  onChangeDescrizione,
  onCaneCreato,
}: FormNuovoCaneProps) {
  const [microchip, setMicrochip] = useState("");
  const [statoCane, setStatoCane] = useState<StatoCane>("censito");
  const [noteSanitarie, setNoteSanitarie] = useState("");
  const [inCorso, setInCorso] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [messaggio, setMessaggio] = useState<string | null>(null);

  async function gestisciInvio(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrore(null);
    setMessaggio(null);

    const latNum = Number(lat);
    const lonNum = Number(lon);
    if (
      lat.trim() === "" ||
      lon.trim() === "" ||
      !Number.isFinite(latNum) ||
      !Number.isFinite(lonNum)
    ) {
      setErrore(
        "Inserisci coordinate valide (puoi cliccare direttamente sulla mappa).",
      );
      return;
    }

    setInCorso(true);
    try {
      const nuovo = await apiFetch<Cane>("/cani", {
        method: "POST",
        body: JSON.stringify({
          codice_microchip: microchip,
          stato_attuale: statoCane,
          lat: latNum,
          lon: lonNum,
          descrizione,
          foto_url: null,
          note_sanitarie: noteSanitarie.trim() || null,
        }),
      });
      onCaneCreato(nuovo);
      setMicrochip("");
      setStatoCane("censito");
      setNoteSanitarie("");
      onChangeLat("");
      onChangeLon("");
      onChangeDescrizione("");
      setMessaggio(`Cane #${nuovo.id} censito correttamente.`);
    } catch (err: unknown) {
      setErrore(
        err instanceof Error ? err.message : "Errore durante il censimento",
      );
    } finally {
      setInCorso(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Censisci nuovo cane</CardTitle>
        <CardDescription>
          Inserisci il microchip a 15 cifre e le coordinate (puoi cliccare sulla
          mappa sopra per compilarle).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={gestisciInvio} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="microchip">Codice microchip</Label>
            <Input
              id="microchip"
              value={microchip}
              onChange={(e) => setMicrochip(e.target.value)}
              placeholder="380260000123456"
              maxLength={15}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label>Stato attuale</Label>
            <div className="grid grid-cols-3 gap-2">
              {STATI_CANE.map((st) => (
                <Button
                  key={st.valore}
                  type="button"
                  size="sm"
                  variant={statoCane === st.valore ? "default" : "outline"}
                  onClick={() => setStatoCane(st.valore)}
                >
                  {st.etichetta}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="cane_lat">Latitudine</Label>
              <Input
                id="cane_lat"
                value={lat}
                onChange={(e) => onChangeLat(e.target.value)}
                placeholder="45.4642"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cane_lon">Longitudine</Label>
              <Input
                id="cane_lon"
                value={lon}
                onChange={(e) => onChangeLon(e.target.value)}
                placeholder="9.1900"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cane_desc">Descrizione</Label>
            <Textarea
              id="cane_desc"
              value={descrizione}
              onChange={(e) => onChangeDescrizione(e.target.value)}
              minLength={3}
              maxLength={1000}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cane_note">
              Note sanitarie / interne (opzionale)
            </Label>
            <Textarea
              id="cane_note"
              value={noteSanitarie}
              onChange={(e) => setNoteSanitarie(e.target.value)}
            />
          </div>

          {errore && (
            <Alert variant="destructive">
              <AlertTitle>Errore</AlertTitle>
              <AlertDescription>{errore}</AlertDescription>
            </Alert>
          )}

          {messaggio && (
            <Alert>
              <AlertTitle>Completato</AlertTitle>
              <AlertDescription>{messaggio}</AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full" disabled={inCorso}>
            {inCorso ? "Salvataggio..." : "Salva cane censito"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
