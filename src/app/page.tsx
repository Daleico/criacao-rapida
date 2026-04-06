"use client";

import { useState } from "react";
import SearchForm from "@/components/SearchForm";
import DataDisplay from "@/components/DataDisplay";

export default function HomePage() {
  const [refreshToken, setRefreshToken] = useState(0);

  function handleSaved() {
    setRefreshToken((prev) => prev + 1);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-6 p-6">
      <header className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur">
        <h1 className="text-3xl font-bold tracking-tight text-slate-100">
          Template Modular Next.js
        </h1>
        <p className="mt-2 text-slate-300">
          Busca dados via API publica, persistencia em Postgres (JSONB) e feed de resultados.
        </p>
      </header>

      <div className="flex flex-col gap-6">
        <SearchForm onSaved={handleSaved} />
        <DataDisplay refreshToken={refreshToken} />
      </div>
    </main>
  );
}
