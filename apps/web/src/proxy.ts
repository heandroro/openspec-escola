import { NextResponse, type NextRequest } from "next/server";
import { SESSAO_COOKIE_NAME } from "./lib/session";

export function proxy(request: NextRequest) {
  const temSessao = Boolean(request.cookies.get(SESSAO_COOKIE_NAME)?.value);
  const isLogin = request.nextUrl.pathname === "/login";

  if (!temSessao && !isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (temSessao && isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = "/painel";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
