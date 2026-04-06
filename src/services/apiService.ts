type JsonObject = Record<string, unknown>;

const DEFAULT_API_URL_TEMPLATE = "https://viacep.com.br/ws/{term}/json/";

function getApiUrlTemplate(): string {
  const template = process.env.NEXT_PUBLIC_API_URL_TEMPLATE;
  if (!template) return DEFAULT_API_URL_TEMPLATE;
  return template;
}

function buildEndpoint(template: string, term: string): string {
  // Suporta placeholder "{term}" para encaixar o termo/consulta.
  const encoded = encodeURIComponent(term);
  return template.replaceAll("{term}", encoded);
}

export async function fetchPublicData(query: string): Promise<JsonObject> {
  const normalized = query.trim();

  if (!normalized) {
    throw new Error("Informe um termo de busca valido.");
  }

  const endpoint = buildEndpoint(getApiUrlTemplate(), normalized);

  const response = await fetch(endpoint, {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store"
  });

  if (!response.ok) {
    // Tentamos capturar uma mensagem amigavel quando a API retorna JSON.
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const maybeJson = (await response.json().catch(() => null)) as
        | Record<string, unknown>
        | null;
      const message =
        (maybeJson?.error as string | undefined) ||
        (maybeJson?.message as string | undefined) ||
        `Falha ao consultar API publica. Status: ${response.status}`;
      throw new Error(message);
    }

    const text = await response.text().catch(() => "");
    throw new Error(
      text
        ? `Falha ao consultar API publica: ${text}`
        : `Falha ao consultar API publica. Status: ${response.status}`
    );
  }

  return (await response.json()) as JsonObject;
}
