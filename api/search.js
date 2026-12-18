import {
  buildLinkedInJobBatch,
  buildLinkedInJobUrl,
} from "../lib/linkedin.js";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

function jsonResponse(data, status = 200) {
  return Response.json(data, {
    status,
    headers: CORS_HEADERS,
  });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    if (!searchParams.has("position")) {
      return jsonResponse({
        name: "Job Finder API",
        version: "2.0.0",
        description:
          "Gera URLs otimizadas de busca de vagas no LinkedIn com operadores booleanos e filtros de recência.",
        endpoints: {
          rest: "/api/search",
          mcp: "/api/mcp",
        },
        example:
          "/api/search?position=Analista+de+Dados&seniority=Pleno&modality=remoto&period=6h&exclude=Consultoria,PJ&easyApply=true",
        parameters: {
          position: "string (obrigatório) — cargo ou palavra-chave",
          seniority: "Estagio | Junior | Pleno | Senior (opcional)",
          modality: "1/presencial | 2/remoto | 3/hibrido (obrigatório)",
          location: "string (obrigatório para presencial ou híbrido)",
          period: "24h (r86400) | 12h (r43200) | 6h (r21600) | 1h (r3600)",
          exclude: "string separada por vírgula ou array de termos a excluir",
          easyApply: "boolean — candidatura simplificada (f_AL=true)",
          underTenApplicants: "boolean — menos de 10 candidaturas (f_EA=true)",
        },
      });
    }

    const result = buildLinkedInJobUrl({
      position: searchParams.get("position"),
      seniority: searchParams.get("seniority"),
      modality: searchParams.get("modality"),
      location: searchParams.get("location"),
      period: searchParams.get("period"),
      exclude: searchParams.get("exclude"),
      easyApply: searchParams.get("easyApply"),
      underTenApplicants: searchParams.get("underTenApplicants"),
    });

    return jsonResponse(result);
  } catch (error) {
    console.error("[api/search] GET error:", error);
    return jsonResponse({ error: error.message || "Parâmetros inválidos." }, 400);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    if (Array.isArray(body?.searches)) {
      const batch = buildLinkedInJobBatch(body.searches);
      return jsonResponse(batch);
    }

    const result = buildLinkedInJobUrl(body);
    return jsonResponse(result);
  } catch (error) {
    console.error("[api/search] POST error:", error);
    return jsonResponse({ error: error.message || "Payload inválido." }, 400);
  }
}
