import type { Express } from "express";
import { describe, expect, it } from "vitest";
import { openApiDocument } from "../src/docs/openapi.js";
import { buildInMemoryApp } from "./helpers/inMemoryApp.js";

// `/openapi.json` (and `/docs`, served by middleware and not a discrete
// Express route) deliver the documentation itself — they are not meant to
// be documented as just another business endpoint.
const DOC_DELIVERY_PATHS = new Set(["/openapi.json"]);

// Converte o regexp que o Express gera para um mount path de volta ao path
// legível, no formato do OpenAPI. Cobre mounts simples (`/turmas`) e mounts
// com parâmetro (`/alunos/:alunoId/matriculas`), cujo regexp traz cada
// parâmetro como um grupo de captura, nomeado em `layer.keys` na mesma ordem.
function mountPrefixFromRegexp(regexp: RegExp, keys: { name: string }[]): string {
  let source = regexp.source.replace(/^\^/, "").replace(/\\\/\?\(\?=\\\/\|\$\)$/, "");

  let keyIndex = 0;
  source = source.replace(/\(\?:\\\/\(\[\^\/\]\+\?\)\)/g, () => {
    const key = keys[keyIndex++];
    return key ? `/{${key.name}}` : "";
  });

  return source.replace(/\\\//g, "/");
}

function collectExpressRoutes(app: Express): string[] {
  const routes: string[] = [];

  function walk(stack: unknown[], prefix: string): void {
    for (const rawLayer of stack) {
      const layer = rawLayer as {
        route?: { path: string; methods: Record<string, boolean> };
        name?: string;
        regexp: RegExp;
        keys?: { name: string }[];
        handle?: { stack?: unknown[] };
      };

      if (layer.route) {
        const routePath = layer.route.path === "/" ? "" : layer.route.path;
        const fullPath = (prefix + routePath).replace(/:([A-Za-z0-9_]+)/g, "{$1}") || "/";
        if (DOC_DELIVERY_PATHS.has(fullPath)) continue;
        for (const method of Object.keys(layer.route.methods)) {
          routes.push(`${method.toUpperCase()} ${fullPath}`);
        }
      } else if (layer.name === "router" && layer.handle?.stack) {
        walk(layer.handle.stack, prefix + mountPrefixFromRegexp(layer.regexp, layer.keys ?? []));
      }
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  walk((app as any)._router.stack, "");
  return routes;
}

function collectOpenApiRoutes(): string[] {
  const routes: string[] = [];
  for (const [path, methods] of Object.entries(openApiDocument.paths ?? {})) {
    for (const method of Object.keys(methods as object)) {
      routes.push(`${method.toUpperCase()} ${path}`);
    }
  }
  return routes;
}

describe("Contrato OpenAPI vs. rotas Express", () => {
  it("toda rota registrada no Express está documentada, e vice-versa", () => {
    const expressRoutes = collectExpressRoutes(buildInMemoryApp()).sort();
    const openApiRoutes = collectOpenApiRoutes().sort();

    expect(expressRoutes).toEqual(openApiRoutes);
  });
});
