import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { escapeHtml, renderHtml } from "../../build.js";
import { matches, normalize, searchTerms, stem } from "../../js/app.js";
import { buildPrompt, categories, promptMethod, prompts } from "./prompts.ts";

const draft = {
  title: "Tarefa de teste",
  kind: "analise",
  task: "Analise o documento.",
  needs: ["documento", "canal: carta ou e-mail"],
  extras: ["prazo"],
  output: ["resumo", "conclusão"],
  limits: "Cuidado de teste.",
  missing: "Peça o documento.",
};

test("põe o material antes das instruções e repete a tarefa no fim", () => {
  const result = buildPrompt(draft);
  assert.ok(result.startsWith("<material>"));
  assert.ok(result.includes("Documento: [preencher]\nCanal (carta ou e-mail): [preencher]\n\nSe tiver, ajuda:\nPrazo: [preencher]\n</material>"));
  assert.ok(result.includes("<entrega>\n1. resumo\n2. conclusão\n"));
  assert.ok(result.indexOf("</material>") < result.indexOf("<tarefa>"));
  assert.ok(result.split("</se_faltar_informacao>")[1].includes('"Tarefa de teste"'));
});

test("inclui só as regras que o tipo da tarefa pede", () => {
  const analysis = buildPrompt({ ...draft, extras: [] });
  assert.match(analysis, /alegação, prova ou inferência/);
  assert.doesNotMatch(analysis, /Se tiver, ajuda|passo a passo|<pasta_do_computador>/);

  assert.doesNotMatch(buildPrompt({ ...draft, kind: "mensagem" }), /alegação, prova ou inferência/);
  assert.match(buildPrompt({ ...draft, kind: "peca" }), /"Nota interna"/);
  assert.match(buildPrompt({ ...draft, calc: true, folder: "liste." }), /passo a passo[^]*<pasta_do_computador>/);
});

test("mantém ids únicos e todos os links já publicados (p0 a p68, menos p12)", () => {
  const ids = prompts.flatMap((prompt) => [prompt.id, ...prompt.replaces]);
  assert.equal(new Set(ids).size, ids.length);
  const published = Array.from({ length: 69 }, (_, index) => `p${index}`).filter((id) => id !== "p12");
  assert.deepEqual(published.filter((id) => !ids.includes(id)), []);
});

test("segue a ordem dos temas e abre pela petição inicial", () => {
  assert.equal(prompts[0].title, "Petição inicial");
  assert.deepEqual([...new Set(prompts.map((prompt) => prompt.category))], categories.map((category) => category.id));
});

test("não cita modelo nem produto de IA no texto", () => {
  for (const { title, prompt } of prompts) {
    assert.doesNotMatch(prompt, /claude|gemini|chatgpt|cowork|codex|anthropic|openai/i, title);
  }
});

test("todos os prompts têm campos preenchidos e keywords úteis", () => {
  const validCategories = new Set(categories.map((category) => category.id));
  for (const prompt of prompts) {
    assert.ok(validCategories.has(prompt.category), prompt.id);
    assert.ok(prompt.title.trim().length > 0, prompt.id);
    assert.ok(prompt.purpose.trim().length > 0, prompt.id);
    assert.ok(prompt.task.trim().length > 0, prompt.id);
    assert.ok(prompt.needs.length > 0, prompt.id);
    assert.ok(prompt.output.length > 0, prompt.id);
    assert.ok(prompt.limits.trim().length > 0, prompt.id);
    assert.ok(prompt.missing.trim().length > 0, prompt.id);

    if (prompt.keywords) {
      const baseText = ` ${normalize(`${prompt.title} ${prompt.purpose} ${prompt.needs.join(" ")}`)}`;
      for (const keyword of prompt.keywords.split(/\s+/)) {
        const terms = searchTerms(keyword);
        assert.ok(
          terms.length > 0 && !matches(baseText, terms),
          `${prompt.id} (${prompt.title}) tem keyword redundante: "${keyword}"`,
        );
      }
    }
  }
});

test("o README informa a quantidade certa de prompts e a data de revisão", () => {
  const readme = readFileSync(new URL("../../README.md", import.meta.url), "utf8");
  assert.ok(readme.includes(`${prompts.length} prompts gratuitos`));
  assert.ok(readme.includes(promptMethod.reviewedOn));
});

test("a busca normaliza acentos, ignora palavras vazias e casa prefixo e plural", () => {
  assert.equal(normalize("Petição Inicial — nº 1!"), "peticao inicial n 1");
  assert.equal(stem("peticoes"), "petic");
  assert.equal(stem("peticao"), "petic");
  assert.equal(stem("revisar"), "revisa");
  assert.equal(stem("lei"), "lei");

  const text = ` ${normalize("Petição inicial Liga cada fato à prova ajuizamento")}`;
  assert.ok(matches(text, searchTerms("como fazer petições")));
  assert.ok(matches(text, searchTerms("ajuizar")));
  assert.ok(!matches(text, searchTerms("contestação")));
});

test("o build gera HTML válido com todos os prompts, links antigos e âncoras internas", () => {
  assert.equal(escapeHtml(`<a href="x">&'</a>`), "&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;");

  const html = renderHtml();
  assert.ok(html.startsWith("<!doctype html>"));
  assert.ok(html.includes(`<h1>${prompts.length} prompts jurídicos prontos para copiar</h1>`));
  assert.ok(html.includes('<meta property="og:locale" content="pt_BR" />'));
  assert.ok(html.includes('<meta name="twitter:title"'));

  for (const prompt of prompts) {
    assert.ok(html.includes(`id="${prompt.id}"`), `falta card ${prompt.id}`);
    for (const oldId of prompt.replaces) {
      assert.ok(html.includes(`id="${oldId}"`), `falta âncora antiga ${oldId}`);
    }
  }

  for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(html.includes(`id="${target}"`), `link interno quebrado: #${target}`);
  }

  // Garante que a minificação preservou quebras de linha dentro de <pre> e seletores descendentes no CSS.
  assert.match(html, /<pre>&lt;material&gt;\n/);
  assert.ok(html.includes(".site-footer :focus-visible"));
});
