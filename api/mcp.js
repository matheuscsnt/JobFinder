import {
  buildLinkedInJobBatch,
  buildLinkedInJobUrl,
} from "../lib/linkedin.js";

const PROTOCOL_VERSION = "2025-03-26";
const SERVER_INFO = {
  name: "job-finder",
  version: "2.0.0",
};

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version",
};

const SEARCH_ITEM_PROPERTIES = {
  position: {
    type: "string",
    description:
      'Cargo ou palavra-chave principal da vaga (ex: "Analista de Dados", "BI Analyst", "AI Engineer").',
  },
  seniority: {
    type: "string",
    enum: ["Estagio", "Junior", "Pleno", "Senior"],
    description:
      "Senioridade desejada. Exclui automaticamente os outros níveis com operadores NOT.",
  },
  modality: {
    type: "string",
    enum: ["presencial", "remoto", "hibrido", "1", "2", "3"],
    description:
      "Modalidade de trabalho: presencial (1), remoto (2) ou hibrido (3).",
  },
  location: {
    type: "string",
    description:
      'Localização (obrigatória para presencial ou híbrido, ex: "Salvador, BA" ou "São Paulo, SP").',
  },
  period: {
    type: "string",
    enum: ["24h", "12h", "6h", "1h", "r86400", "r43200", "r21600", "r3600"],
    description: "Janela de publicação da vaga. Padrão: 24h.",
  },
  exclude: {
    type: "array",
    items: { type: "string" },
    description:
      'Termos extras para excluir via operador NOT (ex: ["Consultoria", "PJ", "Banco de Talentos"]).',
  },
  easyApply: {
    type: "boolean",
    description:
      "Quando true, filtra apenas vagas com Candidatura Simplificada (f_AL=true).",
  },
  underTenApplicants: {
    type: "boolean",
    description:
      "Quando true, filtra apenas vagas com menos de 10 candidaturas (f_EA=true).",
  },
};

const TOOLS = [
  {
    name: "build_linkedin_job_search",
    description:
      "Gera uma URL otimizada de busca de vagas no LinkedIn ordenada pelas mais recentes (sortBy=DD), com exclusão booleana automática de outras senioridades, filtros de recência (24h, 12h, 6h, 1h) e filtros avançados.",
    inputSchema: {
      type: "object",
      properties: SEARCH_ITEM_PROPERTIES,
      required: ["position", "modality"],
      additionalProperties: false,
    },
  },
  {
    name: "build_linkedin_job_batch",
    description:
      "Gera um pacote com múltiplas URLs otimizadas de busca no LinkedIn em uma única chamada — ideal para rotinas diárias de agentes ou múltiplas variações de cargo/modalidade.",
    inputSchema: {
      type: "object",
      properties: {
        searches: {
          type: "array",
          minItems: 1,
          maxItems: 20,
          description: "Lista de buscas para gerar (até 20 por chamada).",
          items: {
            type: "object",
            properties: {
              label: {
                type: "string",
                description:
                  'Nome curto para identificar esta busca (ex: "BI Pleno Remoto 6h").',
              },
              ...SEARCH_ITEM_PROPERTIES,
            },
            required: ["position", "modality"],
            additionalProperties: false,
          },
        },
      },
      required: ["searches"],
      additionalProperties: false,
    },
  },
];

function jsonRpcSuccess(id, result) {
  return {
    jsonrpc: "2.0",
    id,
    result,
  };
}

function jsonRpcError(id, code, message, data) {
  const error = { code, message };
  if (data !== undefined) error.data = data;
  return {
    jsonrpc: "2.0",
    id: id ?? null,
    error,
  };
}

function handleSingleMessage(msg) {
  if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0") {
    return jsonRpcError(null, -32600, "Invalid Request");
  }

  const { id, method, params } = msg;
  const isNotification = id === undefined || id === null;

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return null;
  }

  if (method === "initialize") {
    const clientVersion =
      typeof params?.protocolVersion === "string"
        ? params.protocolVersion
        : PROTOCOL_VERSION;
    return jsonRpcSuccess(id, {
      protocolVersion: clientVersion,
      capabilities: {
        tools: {},
      },
      serverInfo: SERVER_INFO,
    });
  }

  if (method === "ping") {
    return jsonRpcSuccess(id, {});
  }

  if (method === "tools/list") {
    return jsonRpcSuccess(id, { tools: TOOLS });
  }

  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments ?? {};

    try {
      let output;
      if (toolName === "build_linkedin_job_search") {
        output = buildLinkedInJobUrl(args);
      } else if (toolName === "build_linkedin_job_batch") {
        output = buildLinkedInJobBatch(args.searches);
      } else {
        return jsonRpcError(id, -32602, `Tool desconhecida: "${toolName}"`);
      }

      return jsonRpcSuccess(id, {
        content: [
          {
            type: "text",
            text: JSON.stringify(output, null, 2),
          },
        ],
        structuredContent: output,
      });
    } catch (error) {
      return jsonRpcSuccess(id, {
        isError: true,
        content: [
          {
            type: "text",
            text: error.message || "Erro ao processar argumentos da tool.",
          },
        ],
      });
    }
  }

  if (isNotification) {
    return null;
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export function GET(request) {
  const accept = request.headers.get("accept") || "";
  if (accept.includes("text/event-stream") && !accept.includes("text/html")) {
    return new Response(null, {
      status: 405,
      headers: {
        ...CORS_HEADERS,
        Allow: "POST, OPTIONS",
      },
    });
  }

  return Response.json(
    {
      name: SERVER_INFO.name,
      version: SERVER_INFO.version,
      transport: "streamable-http",
      protocolVersion: PROTOCOL_VERSION,
      tools: TOOLS.map((t) => ({ name: t.name, description: t.description })),
      usage:
        "Conecte este endpoint como servidor MCP remoto (Streamable HTTP) no Claude, Cursor, ChatGPT ou seu agente favorito.",
    },
    { status: 200, headers: CORS_HEADERS }
  );
}

export async function POST(request) {
  try {
    const payload = await request.json();

    if (Array.isArray(payload)) {
      if (payload.length === 0) {
        return Response.json(jsonRpcError(null, -32600, "Invalid Request"), {
          status: 400,
          headers: CORS_HEADERS,
        });
      }
      const responses = payload
        .map((msg) => handleSingleMessage(msg))
        .filter((res) => res !== null);

      if (responses.length === 0) {
        return new Response(null, { status: 202, headers: CORS_HEADERS });
      }
      return Response.json(responses, { status: 200, headers: CORS_HEADERS });
    }

    const response = handleSingleMessage(payload);
    if (response === null) {
      return new Response(null, { status: 202, headers: CORS_HEADERS });
    }

    return Response.json(response, { status: 200, headers: CORS_HEADERS });
  } catch (error) {
    console.error("[api/mcp] POST error:", error);
    return Response.json(
      jsonRpcError(null, -32700, "Parse error: JSON inválido."),
      { status: 400, headers: CORS_HEADERS }
    );
  }
}
