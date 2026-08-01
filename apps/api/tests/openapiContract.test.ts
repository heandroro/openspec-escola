import type { Express } from "express";
import { describe, expect, it } from "vitest";
import { openApiDocument } from "../src/docs/openapi.js";
import { buildInMemoryApp } from "./helpers/inMemoryApp.js";

// `/openapi.json` (and `/docs`, served by middleware and not a discrete
// Express route) deliver the documentation itself — they are not meant to
// be documented as just another business endpoint.
const DOC_DELIVERY_PATHS = new Set(["/openapi.json"]);

function mountPrefixFromRegexp(regexp: RegExp): string {
  const match = regexp.source.match(/^\^\\\/(.+)\\\/\?\(\?=\\\/\|\$\)$/);
  if (!match) return "";
  return "/" + match[1].replace(/\\\//g, "/");
}

function collectExpressRoutes(app: Express): string[] {
  const routes: string[] = [];

  function walk(stack: unknown[], prefix: string): void {
    for (const rawLayer of stack) {
      const layer = rawLayer as {
        route?: { path: string; methods: Record<string, boolean> };
        name?: string;
        regexp: RegExp;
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
        walk(layer.handle.stack, prefix + mountPrefixFromRegexp(layer.regexp));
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
