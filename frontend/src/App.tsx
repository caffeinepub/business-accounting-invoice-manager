import { RouterProvider, createRouter, createRootRoute, createRoute, Outlet } from '@tanstack/react-router';
import { Navigation } from '@/components/Navigation';
import { Dashboard } from '@/pages/Dashboard';
import { Clients } from '@/pages/Clients';
import { Invoices } from '@/pages/Invoices';
import { Expenses } from '@/pages/Expenses';
import { Reports } from '@/pages/Reports';
import { Toaster } from '@/components/ui/sonner';

// Root layout with navigation
function RootLayout() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      {/* Desktop: offset for sidebar; Mobile: offset for top header */}
      <main className="lg:pl-64 pt-16 lg:pt-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Outlet />
        </div>
        {/* Footer */}
        <footer className="border-t border-border mt-12 px-4 sm:px-6 lg:px-8 py-6 no-print">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>© {new Date().getFullYear()} BizLedger Pro. All rights reserved.</span>
            <span>
              Built with{' '}
              <span className="text-gold">♥</span>{' '}
              using{' '}
              <a
                href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'bizledger-pro')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-foreground transition-colors"
              >
                caffeine.ai
              </a>
            </span>
          </div>
        </footer>
      </main>
      <Toaster richColors position="top-right" />
    </div>
  );
}

// Route definitions
const rootRoute = createRootRoute({ component: RootLayout });

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Dashboard,
});

const clientsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/clients',
  component: Clients,
});

const invoicesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/invoices',
  component: Invoices,
});

const expensesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/expenses',
  component: Expenses,
});

const reportsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/reports',
  component: Reports,
});

const routeTree = rootRoute.addChildren([
  dashboardRoute,
  clientsRoute,
  invoicesRoute,
  expensesRoute,
  reportsRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
