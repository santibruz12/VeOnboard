import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Bell, LogOut } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

export default function Header() {
  const { usuario, cerrarSesion } = useAuth();

  // Obtener notificaciones (simulado)
  const { data: notificaciones = [] } = useQuery<any[]>({
    queryKey: ['/api/notificaciones'],
    enabled: false, // Deshabilitado hasta implementar endpoint
  });

  return (
    <header className="bg-card border-b border-border px-6 py-4 flex items-center justify-between">
      <div>
        <h2 className="text-xl font-semibold text-foreground" data-testid="titulo-pagina">
          Tablero Principal
        </h2>
        <p className="text-sm text-muted-foreground mt-1" data-testid="saludo-usuario">
          Bienvenido, {usuario?.nombres} {usuario?.apellidos} - {usuario?.rol?.replace('_', ' ').toUpperCase()}
        </p>
      </div>

      <div className="flex items-center space-x-4">
        {/* Notificaciones */}
        <Button
          variant="ghost"
          size="icon"
          className="relative text-muted-foreground hover:text-foreground"
          data-testid="button-notificaciones"
        >
          <Bell className="w-5 h-5" />
          {notificaciones.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {notificaciones.length}
            </span>
          )}
        </Button>

        {/* Perfil */}
        <div className="flex items-center space-x-3">
          <div className="text-right">
            <p className="text-sm font-medium text-foreground" data-testid="nombre-usuario">
              {usuario?.nombres} {usuario?.apellidos}
            </p>
            <p className="text-xs text-muted-foreground" data-testid="rol-usuario">
              {usuario?.rol?.replace('_', ' ').toUpperCase()}
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            className="w-8 h-8 rounded-full font-medium"
            data-testid="avatar-usuario"
          >
            {usuario?.nombres?.[0]}{usuario?.apellidos?.[0]}
          </Button>
        </div>

        {/* Cerrar sesión */}
        <Button
          variant="ghost"
          size="icon"
          onClick={cerrarSesion}
          className="text-muted-foreground hover:text-destructive"
          data-testid="button-cerrar-sesion"
        >
          <LogOut className="w-5 h-5" />
        </Button>
      </div>
    </header>
  );
}
