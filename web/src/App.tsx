import { useEffect } from "react";
import { createBrowserRouter, Outlet, RouterProvider, useLocation, useNavigationType } from "react-router";
import { useLenis } from "lenis/react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SmoothScroll } from "@/components/SmoothScroll";
import Home from "@/pages/Home";
import NotFound from "@/pages/NotFound";

/** Every page but the home page loads on first visit, so the intro starts sooner. */
const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({ Component: (await load()).default });

/** New pages open at the top (or at their #anchor); back/forward keeps the browser's position. */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  const type = useNavigationType();
  const lenis = useLenis();
  useEffect(() => {
    if (type === "POP") return;
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        if (lenis) lenis.scrollTo(el, { offset: -90 });
        else el.scrollIntoView();
        return;
      }
    }
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
  }, [pathname, hash, type, lenis]);
  return null;
}

function Layout() {
  return (
    <SmoothScroll>
      <ScrollManager />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] btn btn-light">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
    </SmoothScroll>
  );
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    // shown for the moment a page's code is loading on the very first visit
    HydrateFallback: () => <div className="min-h-svh bg-limewash" />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/v2", lazy: page(() => import("@/pages/HomeV2")) },
      { path: "/rooms", lazy: page(() => import("@/pages/Rooms")) },
      { path: "/rooms/:slug", lazy: page(() => import("@/pages/Room")) },
      { path: "/gallery", lazy: page(() => import("@/pages/Gallery")) },
      { path: "/village", lazy: page(() => import("@/pages/Village")) },
      { path: "/booking", lazy: page(() => import("@/pages/Booking")) },
      { path: "/contact", lazy: page(() => import("@/pages/Contact")) },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
