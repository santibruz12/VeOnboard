import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { 
  Users, 
  LayoutDashboard, 
  FileText, 
  Clock, 
  LogOut, 
  BarChart3, 
  Settings,
  Menu,
  ChevronLeft 
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SidebarProps {
  colapsado: boolean;
  onToggle: () => void;
}

interface NavItem {
  titulo: string;
  href: string;
  icono: React.ComponentType<{ className?: string }>;
  submenu?: { titulo: string; href: string }[];
}

const navItems: NavItem[] = [
  {
    titulo: 'Tablero Principal',
    href: '/',
    icono: LayoutDashboard,
  },
  {
    titulo: 'Empleados',
    href: '/empleados',
    icono: Users,
    submenu: [
      { titulo: 'Directorio', href: '/empleados' },
      { titulo: 'Candidatos', href: '/empleados/candidatos' },
      { titulo: 'Expedientes', href: '/empleados/expedientes' },
    ],
  },
  {
    titulo: 'Contratos',
    href: '/contratos',
    icono: FileText,
  },
  {
    titulo: 'Períodos de Prueba',
    href: '/periodos-prueba',
    icono: Clock,
  },
  {
    titulo: 'Egresos',
    href: '/egresos',
    icono: LogOut,
  },
  {
    titulo: 'Reportes',
    href: '/reportes',
    icono: BarChart3,
  },
];

export default function Sidebar({ colapsado, onToggle }: SidebarProps) {
  const [location] = useLocation();

  return (
    <div className={cn(
      "fixed left-0 top-0 h-full bg-sidebar border-r border-sidebar-border transition-all duration-300 z-30",
      colapsado ? "w-16" : "w-64"
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
        <div className={cn("flex items-center space-x-3", colapsado && "justify-center")}>
          <div className="w-8 h-8 bg-sidebar-primary rounded-lg flex items-center justify-center">
            <Users className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          {!colapsado && (
            <span className="font-bold text-sidebar-foreground">OnBoard HHRR</span>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="p-1 hover:bg-sidebar-accent"
          data-testid="button-toggle-sidebar"
        >
          {colapsado ? (
            <Menu className="w-5 h-5 text-sidebar-foreground" />
          ) : (
            <ChevronLeft className="w-5 h-5 text-sidebar-foreground" />
          )}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-2">
        {navItems.map((item) => {
          const estaActivo = location === item.href;
          
          return (
            <div key={item.href}>
              <Link href={item.href}>
                <Button
                  variant={estaActivo ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start h-10 px-3",
                    estaActivo && "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90",
                    !estaActivo && "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    colapsado && "justify-center px-2"
                  )}
                  data-testid={`nav-${item.href.replace('/', '') || 'dashboard'}`}
                >
                  <item.icono className={cn("w-5 h-5", !colapsado && "mr-3")} />
                  {!colapsado && <span>{item.titulo}</span>}
                </Button>
              </Link>
              
              {/* Submenu */}
              {!colapsado && item.submenu && estaActivo && (
                <div className="ml-8 mt-2 space-y-1">
                  {item.submenu.map((subitem) => (
                    <Link key={subitem.href} href={subitem.href}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start text-sidebar-foreground hover:text-sidebar-accent-foreground"
                        data-testid={`subnav-${subitem.href.replace('/', '')}`}
                      >
                        {subitem.titulo}
                      </Button>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* Configuración */}
        <div className="pt-4 border-t border-sidebar-border">
          <Link href="/configuracion">
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start h-10 px-3 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                colapsado && "justify-center px-2"
              )}
              data-testid="nav-configuracion"
            >
              <Settings className={cn("w-5 h-5", !colapsado && "mr-3")} />
              {!colapsado && <span>Configuración</span>}
            </Button>
          </Link>
        </div>
      </nav>
    </div>
  );
}
