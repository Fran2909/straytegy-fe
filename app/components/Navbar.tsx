"use client";

import {
  Building2,
  LayoutDashboard,
  LogIn,
  LogOut,
  UserPlus,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, getToken, removeToken } from "@/lib/api";
import { Utente } from "@/lib/types";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [utente, setUtente] = useState<Utente | null>(null);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setUtente(null);
      setPronto(true);
      return;
    }

    let attivo = true;
    apiFetch<Utente>("/auth/me")
      .then((me) => {
        if (attivo) setUtente(me);
      })
      .catch(() => {
        if (attivo) {
          removeToken();
          setUtente(null);
        }
      })
      .finally(() => {
        if (attivo) setPronto(true);
      });

    return () => {
      attivo = false;
    };
  }, [pathname]);

  function esci() {
    removeToken();
    setUtente(null);
    router.push("/login");
  }

  const linkAreaPersonale =
    utente?.ruolo === "ente" || utente?.ruolo === "admin"
      ? "/ente"
      : "/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b bg-card/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/logo-icon.png"
            alt="Straytegy"
            width={36}
            height={36}
            className="h-9 w-9 object-contain"
          />
          <span className="font-heading text-xl font-bold tracking-tight text-primary">
            Stray<span className="text-brand-amber">tegy</span>
          </span>
        </Link>

        <nav className="flex items-center gap-2">
          {!pronto ? (
            <div className="h-9 w-32" />
          ) : utente ? (
            <>
              <span className="hidden text-sm text-muted-foreground sm:inline">
                {utente.ragione_sociale ?? utente.username ?? utente.email}
              </span>
              <Link
                href={linkAreaPersonale}
                className={buttonVariants({ variant: "secondary", size: "sm" })}
              >
                {utente.ruolo === "ente" || utente.ruolo === "admin" ? (
                  <Building2 className="mr-1.5 h-4 w-4" />
                ) : (
                  <LayoutDashboard className="mr-1.5 h-4 w-4" />
                )}
                {utente.ruolo === "ente" ? "Area Ente" : "Dashboard"}
              </Link>
              <Button variant="outline" size="sm" onClick={esci}>
                <LogOut className="mr-1.5 h-4 w-4" />
                Esci
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                <LogIn className="mr-1.5 h-4 w-4" />
                Accedi
              </Link>
              <Link
                href="/registrati"
                className={buttonVariants({ size: "sm" })}
              >
                <UserPlus className="mr-1.5 h-4 w-4" />
                Registrati
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
