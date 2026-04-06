"use client";

import { useEffect, useState } from "react";

type Registro = {
  id: number;
  termo_busca: string;
  dados_extraidos: Record<string, unknown>;
  data_criacao: string;
};

type DataDisplayProps = {
  refreshToken: number;
};

const DEFAULT_DISPLAY_FIELDS = "logradouro,bairro,localidade,uf";
const DISPLAY_FIELDS =
  (process.env.NEXT_PUBLIC_DISPLAY_FIELDS ?? DEFAULT_DISPLAY_FIELDS)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

function humanizeKey(key: string) {
  const cleaned = key.replace(/_/g, " ").trim();
  if (!cleaned) return key;
  // Mantem UF/ID etc quando ja estiverem em MAIUSCULO
  if (cleaned.toUpperCase() === cleaned && cleaned.length <= 3) return cleaned;
  return cleaned
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatValue(value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "string") return value.trim() || undefined;
  if (typeof value === "number" || typeof value === "boolean") return String(value);

  // Para arrays/objetos, exibimos como JSON curto.
  try {
    const json = JSON.stringify(value);
    return json && json !== "{}" ? json : undefined;
  } catch {
    return undefined;
  }
}

export default function DataDisplay({ refreshToken }: DataDisplayProps) {
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    async function carregarRegistros() {
      setLoading(true);
      setErro(null);

      try {
        const response = await fetch("/api/data", {
          method: "GET",
          cache: "no-store"
        });

        const result = (await response.json()) as {
          success: boolean;
          data?: Registro[];
          error?: string;
        };

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.error || "Nao foi possivel carregar os registros.");
        }

        setRegistros(result.data);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Erro inesperado ao listar dados.";
        setErro(message);
      } finally {
        setLoading(false);
      }
    }

    carregarRegistros();
  }, [refreshToken]);

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-slate-300">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
          <span>Carregando historico...</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-xl border border-slate-800 bg-slate-900/30"
            />
          ))}
        </div>
      </div>
    );
  }

  if (erro) {
    return (
      <div className="rounded-2xl border border-red-900/50 bg-red-950/30 p-4">
        <p className="text-sm font-medium text-red-200">Nao foi possivel carregar o historico.</p>
        <p className="mt-1 text-sm text-red-300/90">{erro}</p>
        <p className="mt-2 text-xs text-red-300/70">
          Verifique sua conexao com o Postgres e o arquivo `.env.local`, depois reinicie o servidor.
        </p>
      </div>
    );
  }

  if (registros.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <p className="text-sm font-medium text-slate-200">Nenhum registro ainda</p>
        <p className="mt-1 text-sm text-slate-300">
          Faca a primeira busca para popular o banco e visualizar o feed.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
            <h2 className="text-lg font-semibold text-slate-100">Historico</h2>
          <p className="mt-1 text-sm text-slate-300">
              Resultados buscados (extraidos do JSONB)
          </p>
        </div>
        <p className="text-xs text-slate-400">{registros.length} registro(s)</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {registros.map((registro) => {
          const payload = registro.dados_extraidos as Record<string, unknown>;

          return (
            <article
              key={registro.id}
              className="group rounded-2xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur transition hover:-translate-y-0.5 hover:border-slate-700"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-400">Consulta</p>
                  <p className="mt-1 truncate font-semibold text-slate-100">
                    {registro.termo_busca}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs font-medium text-slate-400">Data</p>
                  <p className="mt-1 text-xs text-slate-200">
                    {new Date(registro.data_criacao).toLocaleDateString("pt-BR")}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {DISPLAY_FIELDS.map((fieldKey) => {
                  const raw = payload[fieldKey];
                  const value = formatValue(raw);

                  return (
                    <div
                      key={fieldKey}
                      className="rounded-xl border border-slate-800 bg-slate-950/30 p-3"
                    >
                      <p className="text-xs font-medium text-slate-400">
                        {humanizeKey(fieldKey)}
                      </p>
                      <p className="mt-1 break-words text-sm font-semibold text-slate-100">
                        {value || "—"}
                      </p>
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
