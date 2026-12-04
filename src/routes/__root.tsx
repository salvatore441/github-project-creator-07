import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Página não encontrada</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          A página que você procura não existe ou foi movida.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Não foi possível carregar a página
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ocorreu um erro. Tente atualizar ou volte ao início.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Tentar novamente
          </button>
          <a href="/" className="rounded-md border border-input px-4 py-2 text-sm font-medium">
            Voltar ao início
          </a>
        </div>
      </div>
    </div>
  );
}

// Configure a URL pública HTTPS da hospedagem em VITE_PUBLIC_SITE_URL.
function getSocialPreview() {
  const configuredUrl: unknown = import.meta.env["VITE_PUBLIC_SITE_URL"];
  if (typeof configuredUrl !== "string" || !configuredUrl.trim()) return [];
  try {
    const url = new URL(configuredUrl);
    if (url.protocol !== "https:") return [];
    const image = new URL("/exportacao_cardapio/imagens/super-salada-soberano.webp", url).href;
    return [
      { property: "og:url", content: url.href },
      { property: "og:image", content: image },
      { property: "og:image:alt", content: "Super Salada Soberano" },
      { name: "twitter:image", content: image },
      { name: "twitter:image:alt", content: "Super Salada Soberano" },
    ];
  } catch {
    return [];
  }
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Soberano Sandwiches — O melhor de Mogi" },
      {
        name: "description",
        content:
          "Soberano Sandwiches. Sanduíches caprichados e sabor irresistível em Mogi das Cruzes.",
      },
      { name: "author", content: "Soberano Sandwiches" },
      { property: "og:title", content: "Soberano Sandwiches — O melhor de Mogi" },
      { property: "og:description", content: "A experiência completa em cada mordida." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:site_name", content: "Soberano Sandwiches" },
      { name: "twitter:title", content: "Soberano Sandwiches — O melhor de Mogi" },
      {
        name: "twitter:description",
        content: "Conheça o cardápio e monte seu pedido pelo WhatsApp.",
      },
      ...getSocialPreview(),
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800;900&family=DM+Sans:wght@400;500;600;700;800&display=swap",
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}
