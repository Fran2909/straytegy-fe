"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SubmitEvent, useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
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
import { apiFetch, getToken, removeToken } from "@/lib/api";
import {
  Pelo,
  SegnalazioneCittadino,
  StatoSegnalazione,
  Taglia,
  Utente,
} from "@/lib/types";

const TAGLIE: { valore: Taglia; etichetta: string }[] = [
  { valore: "piccola", etichetta: "Piccola" },
  { valore: "media", etichetta: "Media" },
  { valore: "grande", etichetta: "Grande" },
];

const PELI: { valore: Pelo; etichetta: string }[] = [
  { valore: "corto", etichetta: "Corto" },
  { valore: "medio", etichetta: "Medio" },
  { valore: "lungo", etichetta: "Lungo" },
];

function badgeStato(stato: StatoSegnalazione): {
  testo: string;
  variant: "default" | "secondary" | "outline" | "destructive";
} {
  switch (stato) {
    case "nuova":
      return { testo: "Nuova", variant: "outline" };
    case "in_corso":
      return { testo: "In corso", variant: "secondary" };
    case "risolta":
      return { testo: "Risolta", variant: "default" };
    case "rifiutata":
      return { testo: "Rifiutata", variant: "destructive" };
  }
}

/* TODO: SCOMPORRE IN COMPONENTI*/

export default function DashboardPage() {
  const router = useRouter();

  const [utente, setUtente] = useState<Utente | null>(null);
  const [segnalazioni, setSegnalazioni] = useState<SegnalazioneCittadino[]>([]);
  const [caricamentoPagina, setCaricamentoPagina] = useState(true);
  const [mostraChiuse, setMostraChiuse] = useState(false);

  const [lat, setLat] = useState<number | null>(null);
  const [lon, setLon] = useState<number | null>(null);
  const [statoGps, setStatoGps] = useState<string | null>(null);
  const [indirizzoManuale, setIndirizzoManuale] = useState("");
  const [taglia, setTaglia] = useState<Taglia>("media");
  const [pelo, setPelo] = useState<Pelo>("corto");
  const [colore, setColore] = useState("");
  const [livelloUrgenza, setLivelloUrgenza] = useState<number>(3);
  const [descrizione, setDescrizione] = useState("");

  const [invioInCorso, setInvioInCorso] = useState(false);
  const [erroreForm, setErroreForm] = useState<string | null>(null);
  const [confermaInvio, setConfermaInvio] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    async function caricaDati() {
      try {
        const me = await apiFetch<Utente>("/auth/me");
        if (me.ruolo === "admin") {
          router.replace("/admin");
          return;
        }
        if (me.ruolo === "ente") {
          router.replace("/ente");
          return;
        }
        const mie =
          await apiFetch<SegnalazioneCittadino[]>("/segnalazioni/mie");
        setUtente(me);
        setSegnalazioni(mie);
      } catch {
        removeToken();
        router.replace("/login");
      } finally {
        setCaricamentoPagina(false);
      }
    }

    caricaDati();
  }, [router]);

  function rilevaGps() {
    setErroreForm(null);
    if (!navigator.geolocation) {
      setStatoGps("Il browser non supporta il GPS: usa l'indirizzo manuale.");
      return;
    }
    setStatoGps("Rilevamento posizione in corso...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(Number(pos.coords.latitude.toFixed(6)));
        setLon(Number(pos.coords.longitude.toFixed(6)));
        setStatoGps(null);
      },
      () => {
        setStatoGps("GPS non disponibile o negato: inserisci la via a mano.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function rimuoviGps() {
    setLat(null);
    setLon(null);
    setStatoGps(null);
  }

  async function ricaricaSegnalazioni() {
    try {
      const mie = await apiFetch<SegnalazioneCittadino[]>("/segnalazioni/mie");
      setSegnalazioni(mie);
    } catch (err: unknown) {
      setErroreForm(
        err instanceof Error ? err.message : "Impossibile aggiornare la lista",
      );
    }
  }

  async function gestisciInvio(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setErroreForm(null);
    setConfermaInvio(false);

    const indirizzoPulito = indirizzoManuale.trim();
    if (lat === null && indirizzoPulito.length < 3) {
      setErroreForm(
        "Rileva la posizione GPS oppure inserisci un indirizzo manuale (almeno 3 caratteri).",
      );
      return;
    }

    setInvioInCorso(true);
    try {
      const nuova = await apiFetch<SegnalazioneCittadino>("/segnalazioni", {
        method: "POST",
        body: JSON.stringify({
          lat,
          lon,
          indirizzo_manuale: indirizzoPulito || null,
          taglia,
          pelo,
          colore,
          descrizione_somatica: descrizione.trim() || null,
          livello_urgenza: livelloUrgenza,
          foto_url: null,
        }),
      });

      setSegnalazioni((prev) => [nuova, ...prev]);
      setColore("");
      setDescrizione("");
      setIndirizzoManuale("");
      setLat(null);
      setLon(null);
      setLivelloUrgenza(3);
      setConfermaInvio(true);
    } catch (err: unknown) {
      setErroreForm(
        err instanceof Error ? err.message : "Errore durante l'invio",
      );
    } finally {
      setInvioInCorso(false);
    }
  }

  function esci() {
    removeToken();
    router.push("/login");
  }

  function renderCardSegnalazione(seg: SegnalazioneCittadino) {
    const statoInfo = badgeStato(seg.stato_lavorazione);
    return (
      <Card key={seg.id}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <Badge variant={statoInfo.variant}>{statoInfo.testo}</Badge>
            <span className="text-xs text-muted-foreground">
              Urgenza {seg.livello_urgenza}/5 ·{" "}
              {new Date(seg.created_at).toLocaleString("it-IT", {
                dateStyle: "short",
                timeStyle: "short",
              })}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p className="font-medium capitalize">
            Taglia {seg.taglia} · Pelo {seg.pelo} · {seg.colore}
          </p>

          {seg.descrizione_somatica && (
            <p className="text-muted-foreground">{seg.descrizione_somatica}</p>
          )}

          <p className="text-xs text-muted-foreground">
            {seg.indirizzo_manuale
              ? `Indirizzo: ${seg.indirizzo_manuale}`
              : `Coordinate GPS: ${seg.lat}, ${seg.lon}`}
          </p>

          {seg.riscontro_cittadino && (
            <div className="mt-2 rounded-md border bg-muted/50 p-3 text-xs">
              <span className="font-semibold">Riscontro dell&apos;ente: </span>
              {seg.riscontro_cittadino}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  if (caricamentoPagina || utente === null) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        <p className="text-sm">Caricamento dashboard...</p>
      </main>
    );
  }

  const segnalazioniAperte = segnalazioni.filter(
    (seg) =>
      seg.stato_lavorazione === "nuova" || seg.stato_lavorazione === "in_corso",
  );
  const segnalazioniChiuse = segnalazioni.filter(
    (seg) =>
      seg.stato_lavorazione === "risolta" ||
      seg.stato_lavorazione === "rifiutata",
  );

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Nuova segnalazione</CardTitle>
              <CardDescription>
                Indica dove si trova il cane (GPS o indirizzo) e i tratti
                principali.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={gestisciInvio} className="space-y-5">
                <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Label>Posizione</Label>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={rilevaGps}
                      >
                        Usa GPS
                      </Button>
                      {lat !== null && lon !== null && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={rimuoviGps}
                        >
                          Rimuovi GPS
                        </Button>
                      )}
                    </div>
                  </div>

                  {lat !== null && lon !== null && (
                    <Badge variant="secondary">
                      GPS acquisito: {lat}, {lon}
                    </Badge>
                  )}

                  {statoGps && (
                    <p className="text-xs text-muted-foreground">{statoGps}</p>
                  )}

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="indirizzo_manuale"
                      className="text-xs text-muted-foreground"
                    >
                      Indirizzo manuale (obbligatorio se non usi il GPS)
                    </Label>
                    <Input
                      id="indirizzo_manuale"
                      value={indirizzoManuale}
                      onChange={(e) => setIndirizzoManuale(e.target.value)}
                      placeholder="Es. Via Roma 10, Milano"
                      maxLength={255}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Taglia</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {TAGLIE.map((opz) => (
                      <Button
                        key={opz.valore}
                        type="button"
                        variant={taglia === opz.valore ? "default" : "outline"}
                        onClick={() => setTaglia(opz.valore)}
                      >
                        {opz.etichetta}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Pelo</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {PELI.map((opz) => (
                      <Button
                        key={opz.valore}
                        type="button"
                        variant={pelo === opz.valore ? "default" : "outline"}
                        onClick={() => setPelo(opz.valore)}
                      >
                        {opz.etichetta}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="colore">Colore</Label>
                  <Input
                    id="colore"
                    value={colore}
                    onChange={(e) => setColore(e.target.value)}
                    placeholder="Es. marrone e bianco"
                    minLength={2}
                    maxLength={50}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Livello di urgenza (1-5)</Label>
                  <div className="grid grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Button
                        key={n}
                        type="button"
                        variant={livelloUrgenza === n ? "default" : "outline"}
                        onClick={() => setLivelloUrgenza(n)}
                      >
                        {n}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="descrizione">
                    Note o segni particolari (opzionale)
                  </Label>
                  <Textarea
                    id="descrizione"
                    value={descrizione}
                    onChange={(e) => setDescrizione(e.target.value)}
                    placeholder="Es. ha un collare rosso, zoppica leggermente..."
                    maxLength={1000}
                  />
                </div>

                {erroreForm && (
                  <Alert variant="destructive">
                    <AlertTitle>Errore</AlertTitle>
                    <AlertDescription>{erroreForm}</AlertDescription>
                  </Alert>
                )}

                {confermaInvio && (
                  <Alert>
                    <AlertTitle>Segnalazione inviata</AlertTitle>
                    <AlertDescription>
                      La tua segnalazione è stata registrata e sarà esaminata
                      dagli enti.
                    </AlertDescription>
                  </Alert>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={invioInCorso}
                >
                  {invioInCorso ? "Invio in corso..." : "Invia segnalazione"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                Le mie segnalazioni ({segnalazioniAperte.length})
              </h2>
              <Button
                variant="outline"
                size="sm"
                onClick={ricaricaSegnalazioni}
              >
                Aggiorna
              </Button>
            </div>

            {segnalazioni.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-sm text-muted-foreground">
                  Non hai ancora inviato nessuna segnalazione.
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {segnalazioniAperte.length === 0 ? (
                  <Card>
                    <CardContent className="py-6 text-center text-sm text-muted-foreground">
                      Nessuna segnalazione aperta al momento.
                    </CardContent>
                  </Card>
                ) : (
                  segnalazioniAperte.map(renderCardSegnalazione)
                )}

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="w-full justify-between text-muted-foreground"
                  onClick={() => setMostraChiuse((prev) => !prev)}
                >
                  <span>
                    {mostraChiuse
                      ? `Nascondi segnalazioni chiuse (${segnalazioniChiuse.length})`
                      : `Mostra segnalazioni chiuse (${segnalazioniChiuse.length})`}
                  </span>
                  {mostraChiuse ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </Button>

                {mostraChiuse &&
                  (segnalazioniChiuse.length === 0 ? (
                    <p className="text-center text-xs text-muted-foreground">
                      Nessuna segnalazione chiusa.
                    </p>
                  ) : (
                    segnalazioniChiuse.map(renderCardSegnalazione)
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
