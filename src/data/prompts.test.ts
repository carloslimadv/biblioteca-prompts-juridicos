import { describe, expect, it } from "vitest";
import { buildPrompt, categories, prompts, type PromptDraft } from "./prompts";

const draft: PromptDraft = {
  title: "Tarefa de teste",
  kind: "analise",
  task: "Analise o documento.",
  needs: ["documento", "canal: carta ou e-mail"],
  extras: ["prazo"],
  output: ["resumo", "conclusão"],
  limits: "Cuidado de teste.",
  missing: "Peça o documento.",
};

describe("buildPrompt", () => {
  it("põe o material antes das instruções e repete a tarefa no fim", () => {
    const result = buildPrompt(draft);

    expect(result.startsWith("<material>")).toBe(true);
    expect(result).toContain("Documento: [preencher]\nCanal (carta ou e-mail): [preencher]\n\nSe tiver, ajuda:\nPrazo: [preencher]\n</material>");
    expect(result).toContain("<entrega>\n1. resumo\n2. conclusão\n");
    expect(result.indexOf("</material>")).toBeLessThan(result.indexOf("<tarefa>"));
    expect(result.split("</se_faltar_informacao>")[1]).toContain('"Tarefa de teste"');
  });

  it("usa as regras de prova e fonte nas tarefas jurídicas e as curtas nas demais", () => {
    expect(buildPrompt(draft)).toContain("alegação, prova ou inferência");
    expect(buildPrompt({ ...draft, kind: "mensagem" })).not.toContain("alegação, prova ou inferência");
  });

  it("separa a nota interna da minuta nas peças", () => {
    expect(buildPrompt({ ...draft, kind: "peca" })).toContain('"Nota interna"');
  });

  it("só inclui conta e pasta quando a tarefa pede", () => {
    const plain = buildPrompt({ ...draft, extras: [] });
    expect(plain).not.toContain("Se tiver, ajuda");
    expect(plain).not.toContain("passo a passo");
    expect(plain).not.toContain("<pasta_do_computador>");

    const full = buildPrompt({ ...draft, calc: true, folder: "liste os arquivos." });
    expect(full).toContain("passo a passo");
    expect(full).toContain("<pasta_do_computador>");
  });
});

describe("prompts", () => {
  it("tem ids únicos, inclusive os antigos que foram absorvidos", () => {
    const ids = prompts.flatMap((prompt) => [prompt.id, ...prompt.replaces]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("mantém todos os links publicados até a versão de 49 prompts", () => {
    const ids = new Set(prompts.flatMap((prompt) => [prompt.id, ...prompt.replaces]));
    const published = Array.from({ length: 50 }, (_, index) => `p${index}`).filter((id) => id !== "p12");
    expect(published.filter((id) => !ids.has(id))).toEqual([]);
  });

  it("segue a ordem dos temas e abre pela petição inicial", () => {
    expect(prompts[0].title).toBe("Petição inicial");
    const categoryOrder = categories.map((category) => category.id).filter((id) => id !== "all");
    expect([...new Set(prompts.map((prompt) => prompt.category))]).toEqual(categoryOrder);
  });

  it("funciona em qualquer IA: sem nome de modelo ou de produto no texto", () => {
    for (const prompt of prompts) {
      expect(prompt.prompt, prompt.title).not.toMatch(/claude|gemini|chatgpt|cowork|codex|anthropic|openai/i);
    }
  });
});
