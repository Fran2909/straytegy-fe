"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import FormNuovoCane from "@/app/components/FormNuovoCane";
import ListaCaniEnte from "@/app/components/ListaCaniEnte";
import SezioneSegnalazioni from "@/app/components/SezioneSegnalazioni";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { apiFetch, getToken, removeToken } from "@/lib/api";
import { Cane, SegnalazioneEnte, Utente } from "@/lib/types";
import { Header } from "../components/Header";

const MappaEnte = dynamic(() => import("@/app/components/MappaEnte"), {
  ssr: false,
  loading: () => (
    <div className="flex h-90 w-full items-center justify-center rounded-lg border bg-muted text-sm text-muted-foreground">
      Caricamento mappa...
    </div>
  ),
});

export default function EntePage() {
  const router = useRouter();

  const [utente, setUtente] = useState<Utente | null>(null);
  const [segnalazioni, setSegnalazioni] = useState<SegnalazioneEnte[]>([]);
  const [cani, setCani] = useState<Cane[]>([]);
  const [caricamento, setCaricamento] = useState(true);
  const [vista, setVista] = useState<"segnalazioni" | "cani">("segnalazioni");

  // Stati condivisi tra mappa, segnalazioni e form nuovo cane
  const [nuovoCaneLat, setNuovoCaneLat] = useState("");
  const [nuovoCaneLon, setNuovoCaneLon] = useState("");
  const [nuovoCaneDescrizione, setNuovoCaneDescrizione] = useState("");
  const [ultimoPuntoMappa, setUltimoPuntoMappa] = useState<{
    lat: number;
    lon: number;
  } | null>(null);

  async function caricaTutto() {
    const [listaSeg, listaCani] = await Promise.all([
      apiFetch<SegnalazioneEnte[]>("/segnalazioni"),
      apiFetch<Cane[]>("/cani"),
    ]);
    setSegnalazioni(listaSeg);
    setCani(listaCani);
  }

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    async function init() {
      try {
        const me = await apiFetch<Utente>("/auth/me");
        if (me.ruolo === "cittadino") {
          router.replace("/dashboard");
          return;
        }
        if (me.ruolo === "admin") {
          router.replace("/admin");
          return;
        }
        setUtente(me);
        await caricaTutto();
      } catch {
        removeToken();
        router.replace("/login");
      } finally {
        setCaricamento(false);
      }
    }

    init();
  }, [router]);

  function gestisciClickMappa(lat: number, lon: number) {
    setNuovoCaneLat(String(lat));
    setNuovoCaneLon(String(lon));
    setUltimoPuntoMappa({ lat, lon });
  }

  function censisciDaSegnalazione(seg: SegnalazioneEnte) {
    setVista("cani");
    setNuovoCaneLat(seg.lat !== null ? String(seg.lat) : "");
    setNuovoCaneLon(seg.lon !== null ? String(seg.lon) : "");
    if (seg.lat !== null && seg.lon !== null) {
      setUltimoPuntoMappa({ lat: seg.lat, lon: seg.lon });
    }
    setNuovoCaneDescrizione(
      `Taglia ${seg.taglia}, pelo ${seg.pelo}, ${seg.colore}${
        seg.descrizione_somatica ? ` — ${seg.descrizione_somatica}` : ""
      }`,
    );
  }

  function esci() {
    removeToken();
    router.push("/login");
  }

  if (caricamento || utente === null) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        <p className="text-sm">Caricamento area ente...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <Header nome={utente.ragione_sociale} onLogout={esci} />
        <Button variant="outline" size="sm" onClick={caricaTutto}>
          Aggiorna dati
        </Button>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Mappa operativa riservata</CardTitle>
            <CardDescription>
              Blu = cani censiti ({cani.length}) · Arancio = segnalazioni con
              GPS. Clicca sulla mappa per copiare le coordinate.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <MappaEnte
              cani={cani}
              segnalazioni={segnalazioni}
              onSelezionaPunto={gestisciClickMappa}
            />
          </CardContent>
        </Card>

        <div className="flex gap-2">
          <Button
            variant={vista === "segnalazioni" ? "default" : "outline"}
            onClick={() => setVista("segnalazioni")}
          >
            Segnalazioni ({segnalazioni.length})
          </Button>
          <Button
            variant={vista === "cani" ? "default" : "outline"}
            onClick={() => setVista("cani")}
          >
            Cani censiti ({cani.length})
          </Button>
        </div>

        {vista === "segnalazioni" ? (
          <SezioneSegnalazioni
            segnalazioni={segnalazioni}
            cani={cani}
            onSegnalazioneAggiornata={(agg) =>
              setSegnalazioni((prev) =>
                prev.map((s) => (s.id === agg.id ? agg : s)),
              )
            }
            onCensisciDaQui={censisciDaSegnalazione}
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <FormNuovoCane
              lat={nuovoCaneLat}
              lon={nuovoCaneLon}
              descrizione={nuovoCaneDescrizione}
              onChangeLat={setNuovoCaneLat}
              onChangeLon={setNuovoCaneLon}
              onChangeDescrizione={setNuovoCaneDescrizione}
              onCaneCreato={(nuovo) => setCani((prev) => [...prev, nuovo])}
            />
            <ListaCaniEnte
              cani={cani}
              ultimoPuntoMappa={ultimoPuntoMappa}
              onCaneAggiornato={(agg) =>
                setCani((prev) => prev.map((c) => (c.id === agg.id ? agg : c)))
              }
            />
          </div>
        )}
      </div>
    </main>
  );
}
