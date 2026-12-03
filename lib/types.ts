export type Ruolo = "admin" | "ente" | "cittadino";
export type StatoUtente = "attivo" | "sospeso";
export type Taglia = "piccola" | "media" | "grande";
export type Pelo = "corto" | "medio" | "lungo";
export type StatoSegnalazione = "nuova" | "in_corso" | "risolta" | "rifiutata";
export type StatoCane = "censito" | "cane_quartiere" | "non_piu_randagio";

export interface Utente {
  id: number;
  email: string;
  ruolo: Ruolo;
  ragione_sociale: string;
  username: string;
  stato: StatoUtente;
}

export interface TokenRisposta {
  access_token: string;
  token_type: string;
}

export interface StatisticheGenerali {
  totale_segnalazioni: number;
  segnalazioni_chiuse: number;
}

export interface SegnalazioneCittadino {
  id: number;
  lat: number | null;
  lon: number | null;
  indirizzo_manuale: string | null;
  taglia: Taglia;
  pelo: Pelo;
  colore: string;
  descrizione_somatica: string | null;
  livello_urgenza: number;
  foto_url: string | null;
  stato_lavorazione: StatoSegnalazione;
  riscontro_cittadino: string | null;
  created_at: string;
}

export interface SegnalazioneEnte extends SegnalazioneCittadino {
  id_utente: number;
  id_cane: number | null;
  id_ente: number | null;
  note_interne: string | null;
}

export interface Cane {
  id: number;
  codice_microchip: string;
  stato_attuale: StatoCane;
  lat: number;
  lon: number;
  descrizione: string;
  foto_url: string | null;
  note_sanitarie: string | null;
  data_inserimento: string;
  id_ente: number;
}
