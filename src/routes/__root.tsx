import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import appCss from "../styles.css?url";
import eagleWave from '@/assets/awi/awi-avatar-happy.png';

const queryClient = new QueryClient();

function NotFoundComponent() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-tg-bg px-4 py-10 font-tg text-tg-ink">
      <div className="tg-card w-full max-w-md p-8 text-center">
        <img src="/favicon.png" alt="Philippine Qualifications Framework" className="mx-auto h-12 w-12 object-contain" />
        <img src={eagleWave} alt="Awi, the lawin" className="mx-auto mt-3 h-32 w-32 object-contain" />
        <p className="mt-2 text-sm font-black uppercase tracking-[0.18em] text-tg-blue">404 · Wrong trail</p>
        <h1 className="mt-2 text-3xl font-black">This page is off the quest map.</h1>
        <p className="mt-3 text-sm leading-relaxed text-tg-muted">The page may have moved, or the link may be incomplete.</p>
        <Link to="/" className="tg-press mt-6 inline-flex min-h-12 items-center justify-center rounded-2xl border-b-4 border-tg-blue-lip bg-tg-blue px-6 text-sm font-black uppercase tracking-wide text-tg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tg-blue">
          Back to TANGLAW
        </Link>
      </div>
    </main>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "TANGLAW" },
      { name: "description", content: "Philippine Career Pathway Planner for Senior High students" },
      { property: "og:title", content: "TANGLAW" },
      { name: "twitter:title", content: "TANGLAW" },
      { property: "og:description", content: "Philippine Career Pathway Planner for Senior High students" },
      { name: "twitter:description", content: "Philippine Career Pathway Planner for Senior High students" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Nunito:wght@500;700;800;900&display=swap" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fil" data-theme="light">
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
  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <Toaster />
    </QueryClientProvider>
  );
}
