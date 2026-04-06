export type RegistroApp = {
  id: number;
  termo_busca: string;
  dados_extraidos: Record<string, unknown>;
  data_criacao: string;
};

function assertPostgresUrl(): string {
  const url = process.env.POSTGRES_URL || process.env.DATABASE_URL;

  if (!url) {
    const message =
      "POSTGRES_URL nao configurado. " +
      "Configure o arquivo `.env.local` (na raiz do seu projeto Next) com `POSTGRES_URL` ou `DATABASE_URL` (ou defina no ambiente) e reinicie o servidor.";

    console.error(message, {
      hint: "Verifique se existe `.env.local` na raiz do projeto do Next e se a variavel `POSTGRES_URL` esta preenchida.",
      POSTGRES_URL_found: typeof process.env.POSTGRES_URL !== "undefined",
      DATABASE_URL_found: typeof process.env.DATABASE_URL !== "undefined"
    });

    throw new Error(message);
  }

  return url;
}

async function getSqlTag() {
  // Import dinamico para evitar falhas imediatas no carregamento do modulo
  // quando as variaveis de ambiente ainda nao estao prontas.
  assertPostgresUrl();
  const mod = await import("@vercel/postgres");
  return mod.sql as typeof mod.sql;
}

export async function salvarRegistro(
  termo: string,
  payloadJson: Record<string, unknown>
): Promise<void> {
  const sql = await getSqlTag();

  await sql`
    INSERT INTO registros_app (termo_busca, dados_extraidos)
    VALUES (${termo}, ${JSON.stringify(payloadJson)}::jsonb)
  `;
}

export async function listarRegistros(): Promise<RegistroApp[]> {
  const sql = await getSqlTag();

  const result = await sql<RegistroApp>`
    SELECT id, termo_busca, dados_extraidos, data_criacao
    FROM registros_app
    ORDER BY data_criacao DESC
  `;

  return result.rows;
}
