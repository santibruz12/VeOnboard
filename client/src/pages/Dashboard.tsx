import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, UserPlus, Clock, TrendingDown } from 'lucide-react';

interface Estadisticas {
  empleadosActivos: number;
  nuevosIngresos: number;
  periodosPrueba: number;
  periodosPruebaVenciendo: number;
  rotacionMensual: number;
}

export default function Dashboard() {
  const { data: estadisticas, isLoading } = useQuery<Estadisticas>({
    queryKey: ['/api/estadisticas/dashboard'],
  });

  const { data: periodosVenciendo = [], isLoading: cargandoPeriodos } = useQuery<any[]>({
    queryKey: ['/api/periodos-prueba/venciendo'],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="card-empleados-activos">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Empleados Activos</p>
                <p className="text-2xl font-bold text-foreground">
                  {estadisticas?.empleadosActivos || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
            </div>
            <p className="text-xs text-accent mt-2">Total de empleados activos</p>
          </CardContent>
        </Card>

        <Card data-testid="card-nuevos-ingresos">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Nuevos Ingresos</p>
                <p className="text-2xl font-bold text-foreground">
                  {estadisticas?.nuevosIngresos || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                <UserPlus className="w-6 h-6 text-accent" />
              </div>
            </div>
            <p className="text-xs text-accent mt-2">En el mes actual</p>
          </CardContent>
        </Card>

        <Card data-testid="card-periodos-prueba">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Períodos de Prueba</p>
                <p className="text-2xl font-bold text-foreground">
                  {estadisticas?.periodosPrueba || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {estadisticas?.periodosPruebaVenciendo || 0} vencen pronto
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-rotacion">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Rotación Mensual</p>
                <p className="text-2xl font-bold text-foreground">
                  {estadisticas?.rotacionMensual || 0}%
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <p className="text-xs text-red-600 mt-2">Índice de rotación</p>
          </CardContent>
        </Card>
      </div>

      {/* Sección de períodos de prueba venciendo */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-ingresos-departamento">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Empleados por Estado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Activos</span>
                <div className="flex items-center space-x-2">
                  <div className="w-24 h-2 bg-muted rounded-full">
                    <div className="w-20 h-2 bg-primary rounded-full"></div>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {estadisticas?.empleadosActivos || 0}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Período de Prueba</span>
                <div className="flex items-center space-x-2">
                  <div className="w-24 h-2 bg-muted rounded-full">
                    <div className="w-6 h-2 bg-orange-500 rounded-full"></div>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {estadisticas?.periodosPrueba || 0}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-proximas-acciones">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Próximas Acciones</CardTitle>
          </CardHeader>
          <CardContent>
            {cargandoPeriodos ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            ) : periodosVenciendo.length > 0 ? (
              <div className="space-y-4">
                {periodosVenciendo.slice(0, 5).map((periodo: any) => (
                  <div key={periodo.id} className="flex items-start space-x-3 p-3 bg-muted/50 rounded-lg">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">Evaluación de período de prueba</p>
                      <p className="text-xs text-muted-foreground mt-1">{periodo.empleado} - {periodo.cargo}</p>
                      <p className="text-xs text-orange-600 mt-1">
                        Vence: {new Date(periodo.fechaFinPrevista).toLocaleDateString('es-VE')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No hay períodos de prueba próximos a vencer</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Actividad reciente */}
      <Card data-testid="card-actividad-reciente">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Actividad Reciente</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              Sistema de auditoría en desarrollo. Próximamente se mostrarán las actividades recientes.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
