import { NextRequest, NextResponse } from "next/server";
import { fetchPublicData } from "@/services/apiService";
import { listarRegistros, salvarRegistro } from "@/services/dbService";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { query?: string };
    const query = (body.query ?? "").trim();

    if (!query) {
      return NextResponse.json(
        { success: false, error: "Informe um termo de busca valido." },
        { status: 400 }
      );
    }

    const payload = await fetchPublicData(query);
    await salvarRegistro(query, payload);

    return NextResponse.json({ success: true, data: payload }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro interno ao processar a requisicao.";

    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const registros = await listarRegistros();
    return NextResponse.json({ success: true, data: registros }, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro interno ao listar os registros.";

    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
