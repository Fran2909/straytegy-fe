export type Ruolo = "admin" | "ente" | "cittadino";
export type StatoUtente = "attivo" | "sospeso";

export interface Utente {
  id: number;
  email: string;
  ruolo: Ruolo;
  ragione_sociale: string | null;
  username: string | null;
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
