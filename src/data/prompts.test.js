import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildPrompt, categories, prompts } from "./prompts.ts";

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

test("o README informa a quantidade certa de prompts", () => {
  const readme = readFileSync(new URL("../../README.md", import.meta.url), "utf8");
  assert.ok(readme.includes(`${prompts.length} prompts gratuitos`));
});
