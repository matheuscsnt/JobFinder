export const SENIORITY_LEVELS = ["Estagio", "Junior", "Pleno", "Senior"];

const SENIORITY_ALIASES = {
  estagio: "Estagio",
  "estágio": "Estagio",
  intern: "Estagio",
  internship: "Estagio",
  junior: "Junior",
  "júnior": "Junior",
  jr: "Junior",
  pleno: "Pleno",
  mid: "Pleno",
  "mid-level": "Pleno",
  senior: "Senior",
  "sênior": "Senior",
  sr: "Senior",
};

export const MODALITY_OPTIONS = {
  "1": { code: "1", label: "Presencial" },
  "2": { code: "2", label: "Remoto" },
  "3": { code: "3", label: "Híbrido" },
};

const MODALITY_ALIASES = {
  "1": "1",
  presencial: "1",
  onsite: "1",
  "on-site": "1",
  "2": "2",
  remoto: "2",
  remote: "2",
  "3": "3",
  hibrido: "3",
  "híbrido": "3",
  hybrid: "3",
};

export const PERIOD_OPTIONS = {
  r86400: { code: "r86400", label: "Últimas 24 Horas", hours: 24 },
  r43200: { code: "r43200", label: "Últimas 12 Horas", hours: 12 },
  r21600: { code: "r21600", label: "Últimas 6 Horas", hours: 6 },
  r3600: { code: "r3600", label: "Última 1 Hora", hours: 1 },
};

const PERIOD_ALIASES = {
  r86400: "r86400",
  "24h": "r86400",
  "24": "r86400",
  "1d": "r86400",
  r43200: "r43200",
  "12h": "r43200",
  "12": "r43200",
  r21600: "r21600",
  "6h": "r21600",
  "6": "r21600",
  r3600: "r3600",
  "1h": "r3600",
  "1": "r3600",
};

function normalizeKey(value) {
  return String(value ?? "").trim().toLowerCase();
}

export function normalizeSeniority(value) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return null;
  }
  const normalized = SENIORITY_ALIASES[normalizeKey(value)];
  if (!normalized) {
    throw new Error(
      `Senioridade inválida: "${value}". Use um de: Estagio, Junior, Pleno, Senior.`
    );
  }
  return normalized;
}

export function normalizeModality(value) {
  if (value === undefined || value === null || String(value).trim() === "") {
    throw new Error(
      'Campo "modality" é obrigatório. Use: 1 (Presencial), 2 (Remoto) ou 3 (Híbrido).'
    );
  }
  const normalized = MODALITY_ALIASES[normalizeKey(value)];
  if (!normalized) {
    throw new Error(
      `Modalidade inválida: "${value}". Use: 1/presencial, 2/remoto ou 3/hibrido.`
    );
  }
  return normalized;
}

export function normalizePeriod(value) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return "r86400";
  }
  const normalized = PERIOD_ALIASES[normalizeKey(value)];
  if (!normalized) {
    throw new Error(
      `Período inválido: "${value}". Use: 24h (r86400), 12h (r43200), 6h (r21600) ou 1h (r3600).`
    );
  }
  return normalized;
}

export function parseBooleanFlag(value) {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const v = value.trim().toLowerCase();
    return v === "true" || v === "1" || v === "yes" || v === "sim";
  }
  return false;
}

export function parseExcludeTerms(exclude) {
  if (!exclude) return [];
  const rawList = Array.isArray(exclude)
    ? exclude
    : String(exclude).split(",");

  const seen = new Set();
  const terms = [];

  for (const item of rawList) {
    const clean = String(item ?? "")
      .trim()
      .replace(/^["']+|["']+$/g, "");
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    terms.push(clean);
  }

  return terms;
}

function formatBooleanTerm(term) {
  return /\s/.test(term) ? `"${term}"` : term;
}

export function buildNotClause(seniority, excludeTerms = []) {
  const tokens = [];

  if (seniority && SENIORITY_LEVELS.includes(seniority)) {
    for (const level of SENIORITY_LEVELS) {
      if (level !== seniority) {
        tokens.push(level);
      }
    }
  }

  const existingLower = new Set(tokens.map((t) => t.toLowerCase()));
  for (const term of excludeTerms) {
    if (!existingLower.has(term.toLowerCase())) {
      existingLower.add(term.toLowerCase());
      tokens.push(term);
    }
  }

  if (tokens.length === 0) return "";
  return tokens.map((t) => `NOT ${formatBooleanTerm(t)}`).join(" ");
}

export function buildLinkedInJobUrl(input = {}) {
  const position = String(input.position ?? "").trim();
  if (!position) {
    throw new Error('Campo "position" (cargo) é obrigatório.');
  }

  const seniority = normalizeSeniority(input.seniority);
  const modalityCode = normalizeModality(input.modality);
  const periodCode = normalizePeriod(input.period);
  const location = String(input.location ?? "").trim();
  const excludeTerms = parseExcludeTerms(input.exclude);
  const easyApply = parseBooleanFlag(input.easyApply);
  const underTenApplicants = parseBooleanFlag(input.underTenApplicants);

  if ((modalityCode === "1" || modalityCode === "3") && !location) {
    throw new Error(
      `Campo "location" é obrigatório para modalidade ${MODALITY_OPTIONS[modalityCode].label}.`
    );
  }

  const notClause = buildNotClause(seniority, excludeTerms);
  const booleanQuery = notClause ? `${position} ${notClause}` : position;

  const params = new URLSearchParams();
  params.set("sortBy", "DD");
  params.set("keywords", booleanQuery);
  params.set("f_WT", modalityCode);
  params.set("f_TPR", periodCode);

  if (location && (modalityCode === "1" || modalityCode === "3")) {
    params.set("location", location);
  }

  if (easyApply) {
    params.set("f_AL", "true");
  }

  if (underTenApplicants) {
    params.set("f_EA", "true");
  }

  const url = `https://www.linkedin.com/jobs/search/?${params.toString()}`;

  return {
    url,
    booleanQuery,
    filters: {
      position,
      seniority,
      modality: MODALITY_OPTIONS[modalityCode].label,
      modalityCode,
      period: PERIOD_OPTIONS[periodCode].label,
      periodCode,
      location:
        modalityCode === "1" || modalityCode === "3" ? location : null,
      exclude: excludeTerms,
      easyApply,
      underTenApplicants,
    },
  };
}

export function buildLinkedInJobBatch(searches) {
  if (!Array.isArray(searches) || searches.length === 0) {
    throw new Error('Informe um array "searches" com pelo menos 1 busca.');
  }
  if (searches.length > 20) {
    throw new Error("Limite máximo de 20 buscas por lote.");
  }

  const results = searches.map((item, index) => {
    const label =
      typeof item?.label === "string" && item.label.trim()
        ? item.label.trim()
        : `Busca ${index + 1}`;
    return {
      label,
      ...buildLinkedInJobUrl(item),
    };
  });

  return {
    count: results.length,
    results,
  };
}
