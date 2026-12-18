# Job Finder 🎯

Um "terminal" minimalista e eficiente para injetar parâmetros de busca avançada e encontrar vagas no LinkedIn com precisão cirúrgica. 

O LinkedIn muitas vezes mistura níveis de experiência ou exibe vagas antigas por padrão. Esta ferramenta resolve isso aplicando operadores booleanos automáticos e forçando filtros de ordenação, poupando tempo na hora da prospecção.

**Disclaimer (Sobre a Ideia e Contribuições):** 

*A ideia original desta ferramenta não é minha. Há um tempo, utilizei uma aplicação similar criada por um desenvolvedor (do qual, infelizmente, não me recordo o nome) que acabou saindo do ar. Como eu lembrava da lógica de funcionamento, optei por recriar esta versão. <br> Como a ideia não é originalmente minha e o objetivo final é apenas ajudar trabalhadores que buscam uma vaga, deixei este repositório 100% público. Qualquer pessoa é mais do que bem-vinda para colaborar, usar, replicar e difundir a aplicação. Enjoy!*

## Funcionalidades

* **Filtro Booleano de Senioridade:** Se você busca vagas de "Pleno", a ferramenta automaticamente injeta operadores (`NOT Estagio NOT Junior NOT Senior`) na URL para limpar os resultados.
* **Recência de Alta Precisão:** Filtros focados em velocidade de candidatura: `24h` (`r86400`), `12h` (`r43200`), `6h` (`r21600`) e `1h` (`r3600`), sempre combinados com ordenação por mais recentes (`sortBy=DD`).
* **Filtros Avançados (Web, API e MCP):** Exclusão de termos customizados via `NOT` (ex.: `Consultoria, PJ, Banco de Talentos`), Candidatura Simplificada (`f_AL=true`) e Menos de 10 candidaturas (`f_EA=true`).
* **Localização Dinâmica (UI/UX Inteligente):** O campo de localização só é exibido se a modalidade escolhida for "Presencial" ou "Híbrido". Para vagas remotas, a interface se mantém limpa.
* **MCP Remoto & API REST:** Conecte sua IA (Claude, Cursor, ChatGPT ou agentes) via MCP Streamable HTTP ou integre a API em automações (n8n, scripts) para gerar buscas individuais ou em lote.
* **Design "Developer Tool":** Interface inspirada em terminais de comando (Dark Mode, tipografia Monospace e acentos em verde neon), focada 100% em produtividade.

## Conectando sua IA (MCP & API)

### Servidor MCP Remoto (Streamable HTTP)
Endpoint: `https://buscajob.vercel.app/api/mcp`

```json
{
  "mcpServers": {
    "job-finder": {
      "url": "https://buscajob.vercel.app/api/mcp"
    }
  }
}
```

Tools expostas:
* `build_linkedin_job_search` — gera uma URL otimizada com filtros básicos e avançados.
* `build_linkedin_job_batch` — gera até 20 buscas em uma única chamada para rotinas diárias de agentes.

### API REST (`GET` / `POST`)
Endpoint: `https://buscajob.vercel.app/api/search`

```bash
curl "https://buscajob.vercel.app/api/search?position=Analista+de+Dados&seniority=Pleno&modality=remoto&period=6h&exclude=Consultoria,PJ&easyApply=true"
```

Para gerar buscas em lote, envie um `POST` com `{ "searches": [...] }`.

## Tecnologias Utilizadas

O projeto foi construído para ser leve, rápido e sem dependências complexas (Production-Ready via CDN):
* **HTML5 & Vanilla JavaScript:** Toda a lógica de formatação de strings e manipulação da URL roda nativamente no navegador.
* **Tailwind CSS:** Estilização utilitária aplicada via CDN para garantir um visual moderno e responsivo sem a necessidade de arquivos CSS separados.
* **SVG Inline:** Favicon gerado puramente em código, dispensando o carregamento de imagens externas.

## Como usar

### Acesso Rápido (Online)
A ferramenta está hospedada e pronta para uso via Vercel: 🔗 <a href="https://buscajob.vercel.app/" target="_blank">**Acessar o Job Finder**</a>

### Rodando Localmente
Como é um projeto 100% Client-Side, você não precisa de nenhum servidor.
1. Clone este repositório ou faça o download do arquivo `index.html`.
2. Dê um duplo clique no arquivo `index.html` para abri-lo em qualquer navegador web.

## Exemplos de Uso

Ideal para filtrar oportunidades específicas. Por exemplo, se você está buscando atuar com inteligência artificial:
1. **Cargo:** `Machine Learning`
2. **Senioridade:** `Pleno`
3. **Modalidade:** `Híbrido`
4. **Localização:** `Salvador, BA` (Localização só aparece selecionando híbrido ou presencial)
5. **Período:** `Últimas 24 Horas`

A ferramenta processará esses inputs e abrirá uma nova guia já com todos os filtros aplicados corretamente no LinkedIn.

Fiquem a vontade para colaborar com o desenvolvimento.

---
*Construído para otimizar a busca por oportunidades e limpar o ruído dos algoritmos de recomendação.*