import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "./context/AuthContext";
import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Empleados from "@/pages/Empleados";
import Contratos from "@/pages/Contratos";
import PeriodosPrueba from "@/pages/PeriodosPrueba";
import Egresos from "@/pages/Egresos";
import Reportes from "@/pages/Reportes";
import Sidebar from "@/components/Layout/Sidebar";
import Header from "@/components/Layout/Header";
import { useState } from "react";

function Router() {
  const { estaAutenticado, autenticando } = useAuth();
  const [sidebarColapsado, setSidebarColapsado] = useState(false);

  if (autenticando) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando OnBoard HHRR...</p>
        </div>
      </div>
    );
  }

  if (!estaAutenticado) {
    return (
      <Switch>
        <Route path="/login" component={Login} />
        <Route path="*">
          {() => <Login />}
        </Route>
      </Switch>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar colapsado={sidebarColapsado} onToggle={() => setSidebarColapsado(!sidebarColapsado)} />
      <div className={`transition-all duration-300 ${sidebarColapsado ? 'ml-16' : 'ml-64'}`}>
        <Header />
        <main className="p-6">
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/empleados" component={Empleados} />
            <Route path="/contratos" component={Contratos} />
            <Route path="/periodos-prueba" component={PeriodosPrueba} />
            <Route path="/egresos" component={Egresos} />
            <Route path="/reportes" component={Reportes} />
            <Route component={NotFound} />
          </Switch>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
