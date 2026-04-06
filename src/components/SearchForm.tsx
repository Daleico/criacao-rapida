"use client";

import { FormEvent, useState } from "react";

type SearchFormProps = {
  onSaved: () => void;
};

export default function SearchForm({ onSaved }: SearchFormProps) {
  const [queryInput, setQueryInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [queryErro, setQueryErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMensagem(null);
    setQueryErro(null);

    const queryNormalizada = queryInput.trim();

    if (!queryNormalizada) {
      setQueryErro("Digite um termo de busca.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/data", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ query: queryNormalizada })
      });

      const result = (await response.json()) as {
        success: boolean;
        error?: string;
      };

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Nao foi possivel salvar o registro.");
      }

      setMensagem("Busca executada e salva com sucesso.");
      setQueryInput("");
      onSaved();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Erro inesperado ao enviar requisicao. Tente novamente.";
      setMensagem(message);
    } finally {
      setLoading(false);
    }
  }

  const inputClassName = queryErro
    ? "w-full rounded-md border border-red-500 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:ring-2 focus:ring-red-500"
    : "w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30";

  return (
    <form className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 shadow-sm backdrop-blur" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0 flex-1">
          <label className="mb-2 block text-sm font-medium text-slate-200">
            Buscar por termo
          </label>
          <input
            type="text"
            placeholder="Digite o termo de busca (ex: nome, id, ticker...)"
            className={inputClassName}
            value={queryInput}
            onChange={(event) => setQueryInput(event.target.value)}
            disabled={loading}
            aria-invalid={queryErro ? "true" : "false"}
          />
          {queryErro && <p className="mt-2 text-sm text-red-400">{queryErro}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-blue-800 md:mt-0 md:w-auto"
        >
          {loading && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/60 border-t-transparent" />
          )}
          {loading ? "Buscando..." : "Buscar e salvar"}
        </button>
      </div>

      {mensagem && (
        <p
          className={
            "mt-4 text-sm " +
            (mensagem.toLowerCase().includes("sucesso")
              ? "text-emerald-300"
              : "text-slate-300")
          }
        >
          {mensagem}
        </p>
      )}
    </form>
  );
}
