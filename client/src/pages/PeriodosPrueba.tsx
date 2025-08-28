import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock, AlertTriangle, CheckCircle, XCircle, Calendar } from 'lucide-react';
import { useState } from 'react';

interface PeriodoPrueba {
  id: string;
  empleado: string;
  cargo: string;
  fechaInicio: string;
  fechaFinPrevista: string;
  fechaFinReal: string | null;
  resultadoFinal: string | null;
  comentarios: string | null;
  diasRestantes: number;
}

const estadosPeriodo = {
  'pendiente': { label: 'Pendiente', variant: 'secondary' as const, icono: Clock },
  'aprobado': { label: 'Aprobado', variant: 'default' as const, icono: CheckCircle },
  'rechazado': { label: 'Rechazado', variant: 'destructive' as const, icono: XCircle },
  'vencido': { label: 'Vencido', variant: 'outline' as const, icono: AlertTriangle }
};

export default function PeriodosPrueba() {
  const [filtros, setFiltros] = useState({
    busqueda: '',
    estado: '',
    proximosAVencer: false
  });

  const { data: periodos = [], isLoading } = useQuery<PeriodoPrueba[]>({
    queryKey: ['/api/periodos-prueba'],
  });

  const { data: periodosVenciendo = [], isLoading: cargandoVenciendo } = useQuery<any[]>({
    queryKey: ['/api/periodos-prueba/venciendo'],
  });

  // Calcular estadísticas
  const estadisticas = {
    total: periodos.length,
    pendientes: periodos.filter(p => !p.resultadoFinal).length,
    aprobados: periodos.filter(p => p.resultadoFinal === 'aprobado').length,
    venciendo: periodosVenciendo.length
  };

  // Función para determinar el estado del período
  const determinarEstado = (periodo: PeriodoPrueba): string => {
    if (periodo.resultadoFinal) return periodo.resultadoFinal;
    
    const ahora = new Date();
    const fechaFin = new Date(periodo.fechaFinPrevista);
    
    if (fechaFin < ahora) return 'vencido';
    return 'pendiente';
  };

  // Función para calcular días restantes
  const calcularDiasRestantes = (fechaFinPrevista: string): number => {
    const ahora = new Date();
    const fechaFin = new Date(fechaFinPrevista);
    const diferencia = fechaFin.getTime() - ahora.getTime();
    return Math.ceil(diferencia / (1000 * 3600 * 24));
  };

  const periodosFiltrados = periodos.filter(periodo => {
    const coincideBusqueda = !filtros.busqueda || 
      periodo.empleado.toLowerCase().includes(filtros.busqueda.toLowerCase()) ||
      periodo.cargo.toLowerCase().includes(filtros.busqueda.toLowerCase());

    const estadoPeriodo = determinarEstado(periodo);
    const coincedeEstado = !filtros.estado || estadoPeriodo === filtros.estado;

    const esProximoAVencer = filtros.proximosAVencer ? 
      calcularDiasRestantes(periodo.fechaFinPrevista) <= 7 && calcularDiasRestantes(periodo.fechaFinPrevista) > 0 :
      true;

    return coincideBusqueda && coincedeEstado && esProximoAVencer;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground" data-testid="titulo-periodos-prueba">
            Períodos de Prueba
          </h2>
          <p className="text-muted-foreground mt-1">
            Gestiona y evalúa los períodos de prueba de los empleados
          </p>
        </div>
        <Button className="gap-2" data-testid="button-nuevo-periodo">
          <Clock className="w-4 h-4" />
          Nuevo Período
        </Button>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="card-total-periodos">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{estadisticas.total}</p>
              </div>
              <Calendar className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-pendientes">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pendientes</p>
                <p className="text-2xl font-bold">{estadisticas.pendientes}</p>
              </div>
              <Clock className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-aprobados">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Aprobados</p>
                <p className="text-2xl font-bold">{estadisticas.aprobados}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-venciendo">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Vencen Pronto</p>
                <p className="text-2xl font-bold">{estadisticas.venciendo}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              placeholder="Buscar empleado o cargo..."
              value={filtros.busqueda}
              onChange={(e) => setFiltros(prev => ({ ...prev, busqueda: e.target.value }))}
              data-testid="input-buscar-periodo"
            />
            <Select 
              value={filtros.estado} 
              onValueChange={(value) => setFiltros(prev => ({ ...prev, estado: value }))}
            >
              <SelectTrigger data-testid="select-estado-periodo">
                <SelectValue placeholder="Todos los estados" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los estados</SelectItem>
                <SelectItem value="pendiente">Pendiente</SelectItem>
                <SelectItem value="aprobado">Aprobado</SelectItem>
                <SelectItem value="rechazado">Rechazado</SelectItem>
                <SelectItem value="vencido">Vencido</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center space-x-2">
              <Button
                variant={filtros.proximosAVencer ? "default" : "outline"}
                onClick={() => setFiltros(prev => ({ ...prev, proximosAVencer: !prev.proximosAVencer }))}
                data-testid="button-filtrar-venciendo"
              >
                Solo próximos a vencer
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de períodos */}
      <Card>
        <CardHeader>
          <CardTitle>
            Períodos de Prueba ({periodosFiltrados.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Empleado</TableHead>
                  <TableHead>Cargo</TableHead>
                  <TableHead>Fecha Inicio</TableHead>
                  <TableHead>Fecha Fin Prevista</TableHead>
                  <TableHead>Días Restantes</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-8 w-16" /></TableCell>
                    </TableRow>
                  ))
                ) : periodosFiltrados.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <div className="text-muted-foreground">
                        {filtros.busqueda || filtros.estado || filtros.proximosAVencer
                          ? 'No se encontraron períodos con los filtros aplicados'
                          : 'No hay períodos de prueba registrados'
                        }
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  periodosFiltrados.map((periodo) => {
                    const estado = determinarEstado(periodo);
                    const diasRestantes = calcularDiasRestantes(periodo.fechaFinPrevista);
                    const configuracionEstado = estadosPeriodo[estado as keyof typeof estadosPeriodo];
                    const IconoEstado = configuracionEstado?.icono || Clock;

                    return (
                      <TableRow key={periodo.id} data-testid={`row-periodo-${periodo.id}`}>
                        <TableCell className="font-medium">
                          {periodo.empleado}
                        </TableCell>
                        <TableCell className="text-sm">
                          {periodo.cargo}
                        </TableCell>
                        <TableCell className="text-sm">
                          {new Date(periodo.fechaInicio).toLocaleDateString('es-VE')}
                        </TableCell>
                        <TableCell className="text-sm">
                          {new Date(periodo.fechaFinPrevista).toLocaleDateString('es-VE')}
                        </TableCell>
                        <TableCell className="text-sm">
                          <span className={`font-medium ${
                            diasRestantes <= 0 ? 'text-destructive' :
                            diasRestantes <= 7 ? 'text-orange-600' :
                            'text-foreground'
                          }`}>
                            {diasRestantes > 0 ? `${diasRestantes} días` : 'Vencido'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge variant={configuracionEstado?.variant || 'secondary'} className="gap-1">
                            <IconoEstado className="w-3 h-3" />
                            {configuracionEstado?.label || estado}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              data-testid={`button-evaluar-${periodo.id}`}
                              disabled={!!periodo.resultadoFinal}
                            >
                              {periodo.resultadoFinal ? 'Ver Evaluación' : 'Evaluar'}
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
