import Link from "next/link";
import { Home, LogOut } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type HeaderProps = {
  nome: string;
  onLogout: () => void;
  className?: string;
};

export function Header({ nome, onLogout, className }: HeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-wrap items-center justify-between gap-4 border-b pb-4",
        className,
      )}
    >
      <div className="min-w-0 flex-1 space-y-1">
        <h1 className="wrap-break-words text-2xl font-bold tracking-tight">
          Ciao, {nome}
        </h1>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          Home
        </Link>
        <Button type="button" variant="outline" size="sm" onClick={onLogout}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Esci
        </Button>
      </div>
    </header>
  );
}
