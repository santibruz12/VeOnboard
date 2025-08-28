import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LogOut, Plus, FileCheck, AlertCircle, Users, Calendar } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

interface ProcesoEgreso {
  id: string;
  empleado: string;
  tipoEgreso: string;
  motivoDetallado: string | null;
  fechaSolicitud: string;
  fechaEgresoEfectiva: string | null;
  estadoProceso: string;
  checklistCompletado: any;
}

const tiposEgreso = {
  'voluntario': { label: 'Renuncia Voluntaria', variant: 'default' as const, icono: LogOut },
  'despido': { label: 'Despido', variant: 'destructive' as const, icono: AlertCircle },
  'jubilacion': { label: 'Jubilación', variant: 'secondary' as const, icono: Users },
  'fin_contrato': { label: 'Fin de Contrato', variant: 'outline' as const, icono: Calendar }
};

const estadosProceso = {
  'iniciado': { label: 'Iniciado', variant: 'secondary' as const },
  'en_proceso': { label: 'En Proceso', variant: 'default' as const },
  'completado': { label: 'Completado', variant: 'outline' as const }
};

export default function Egresos() {
  const { toast } = useToast();
  const [filtros, setFiltros] = useState({
    busqueda: '',
    tipoEgreso: '',
    estadoProceso: ''
  });

  const { data: egresos = [], isLoading } = useQuery<ProcesoEgreso[]>({
    queryKey: ['/api/egresos'],
  });

  const { data: empleados = [] } = useQuery({
    queryKey: ['/api/empleados'],
    enabled: false // Solo cargar cuando sea necesario
  });

  const mutacionCrearEgreso = useMutation({
    mutationFn: async (datosEgreso: any) => {
      await apiRequest('POST', '/api/egresos', datosEgreso);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/egresos'] });
      toast({
        title: "Proceso de egreso iniciado",
        description: "El proceso de egreso ha sido registrado exitosamente.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo iniciar el proceso de egreso. Intente nuevamente.",
        variant: "destructive",
      });
    },
  });

  // Calcular estadísticas
  const estadisticas = {
    total: egresos.length,
    iniciados: egresos.filter(e => e.estadoProceso === 'iniciado').length,
    enProceso: egresos.filter(e => e.estadoProceso === 'en_proceso').length,
    completados: egresos.filter(e => e.estadoProceso === 'completado').length
  };

  const egresosFiltrados = egresos.filter(egreso => {
    const coincideBusqueda = !filtros.busqueda || 
      egreso.empleado.toLowerCase().includes(filtros.busqueda.toLowerCase());

    const coincideTipo = !filtros.tipoEgreso || egreso.tipoEgreso === filtros.tipoEgreso;
    const coincedeEstado = !filtros.estadoProceso || egreso.estadoProceso === filtros.estadoProceso;

    return coincideBusqueda && coincideTipo && coincedeEstado;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground" data-testid="titulo-egresos">
            Gestión de Egresos
          </h2>
          <p className="text-muted-foreground mt-1">
            Administra los procesos de salida de empleados
          </p>
        </div>
        <Button className="gap-2" data-testid="button-nuevo-egreso">
          <Plus className="w-4 h-4" />
          Nuevo Egreso
        </Button>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="card-total-egresos">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{estadisticas.total}</p>
              </div>
              <LogOut className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-iniciados">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Iniciados</p>
                <p className="text-2xl font-bold">{estadisticas.iniciados}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-en-proceso">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">En Proceso</p>
                <p className="text-2xl font-bold">{estadisticas.enProceso}</p>
              </div>
              <FileCheck className="w-8 h-8 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-completados">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completados</p>
                <p className="text-2xl font-bold">{estadisticas.completados}</p>
              </div>
              <Users className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              placeholder="Buscar empleado..."
              value={filtros.busqueda}
              onChange={(e) => setFiltros(prev => ({ ...prev, busqueda: e.target.value }))}
              data-testid="input-buscar-egreso"
            />
            <Select 
              value={filtros.tipoEgreso} 
              onValueChange={(value) => setFiltros(prev => ({ ...prev, tipoEgreso: value }))}
            >
              <SelectTrigger data-testid="select-tipo-egreso">
                <SelectValue placeholder="Todos los tipos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los tipos</SelectItem>
                <SelectItem value="voluntario">Renuncia Voluntaria</SelectItem>
                <SelectItem value="despido">Despido</SelectItem>
                <SelectItem value="jubilacion">Jubilación</SelectItem>
                <SelectItem value="fin_contrato">Fin de Contrato</SelectItem>
              </SelectContent>
            </Select>
            <Select 
              value={filtros.estadoProceso} 
              onValueChange={(value) => setFiltros(prev => ({ ...prev, estadoProceso: value }))}
            >
              <SelectTrigger data-testid="select-estado-proceso">
                <SelectValue placeholder="Todos los estados" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los estados</SelectItem>
                <SelectItem value="iniciado">Iniciado</SelectItem>
                <SelectItem value="en_proceso">En Proceso</SelectItem>
                <SelectItem value="completado">Completado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de egresos */}
      <Card>
        <CardHeader>
          <CardTitle>
            Procesos de Egreso ({egresosFiltrados.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Empleado</TableHead>
                  <TableHead>Tipo de Egreso</TableHead>
                  <TableHead>Fecha Solicitud</TableHead>
                  <TableHead>Fecha Egreso</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Motivo</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-8 w-16" /></TableCell>
                    </TableRow>
                  ))
                ) : egresosFiltrados.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <div className="text-muted-foreground">
                        {filtros.busqueda || filtros.tipoEgreso || filtros.estadoProceso
                          ? 'No se encontraron egresos con los filtros aplicados'
                          : 'No hay procesos de egreso registrados'
                        }
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  egresosFiltrados.map((egreso) => {
                    const configuracionTipo = tiposEgreso[egreso.tipoEgreso as keyof typeof tiposEgreso];
                    const configuracionEstado = estadosProceso[egreso.estadoProceso as keyof typeof estadosProceso];
                    const IconoTipo = configuracionTipo?.icono || LogOut;

                    return (
                      <TableRow key={egreso.id} data-testid={`row-egreso-${egreso.id}`}>
                        <TableCell className="font-medium">
                          {egreso.empleado}
                        </TableCell>
                        <TableCell>
                          <Badge variant={configuracionTipo?.variant || 'default'} className="gap-1">
                            <IconoTipo className="w-3 h-3" />
                            {configuracionTipo?.label || egreso.tipoEgreso}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          {new Date(egreso.fechaSolicitud).toLocaleDateString('es-VE')}
                        </TableCell>
                        <TableCell className="text-sm">
                          {egreso.fechaEgresoEfectiva 
                            ? new Date(egreso.fechaEgresoEfectiva).toLocaleDateString('es-VE')
                            : 'No definida'
                          }
                        </TableCell>
                        <TableCell>
                          <Badge variant={configuracionEstado?.variant || 'secondary'}>
                            {configuracionEstado?.label || egreso.estadoProceso}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm max-w-xs truncate">
                          {egreso.motivoDetallado || 'Sin motivo especificado'}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              data-testid={`button-gestionar-${egreso.id}`}
                            >
                              {egreso.estadoProceso === 'completado' ? 'Ver Detalles' : 'Gestionar'}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
