import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Plus, FileText } from 'lucide-react';

interface Contrato {
  id: string;
  empleado: string;
  tipoContrato: string;
  fechaInicio: string;
  fechaFin: string | null;
  salario: number;
  activo: boolean;
}

const tiposContrato = {
  'indefinido': { label: 'Indefinido', variant: 'default' as const },
  'determinado': { label: 'Determinado', variant: 'secondary' as const },
  'obra': { label: 'Por Obra', variant: 'outline' as const },
  'pasantia': { label: 'Pasantía', variant: 'destructive' as const }
};

export default function Contratos() {
  const { data: contratos = [], isLoading } = useQuery<Contrato[]>({
    queryKey: ['/api/contratos'],
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground" data-testid="titulo-contratos">
            Gestión de Contratos
          </h2>
          <p className="text-muted-foreground mt-1">
            Administra los contratos laborales de los empleados
          </p>
        </div>
        <Button className="gap-2" data-testid="button-nuevo-contrato">
          <Plus className="w-4 h-4" />
          Nuevo Contrato
        </Button>
      </div>

      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Contratos Activos</p>
                <p className="text-2xl font-bold">
                  {contratos.filter(c => c.activo).length}
                </p>
              </div>
              <FileText className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Indefinidos</p>
                <p className="text-2xl font-bold">
                  {contratos.filter(c => c.tipoContrato === 'indefinido').length}
                </p>
              </div>
              <div className="w-3 h-8 bg-green-500 rounded"></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Determinados</p>
                <p className="text-2xl font-bold">
                  {contratos.filter(c => c.tipoContrato === 'determinado').length}
                </p>
              </div>
              <div className="w-3 h-8 bg-blue-500 rounded"></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Por Vencer</p>
                <p className="text-2xl font-bold">
                  {contratos.filter(c => {
                    if (!c.fechaFin) return false;
                    const fechaFin = new Date(c.fechaFin);
                    const ahora = new Date();
                    const enTreintaDias = new Date(ahora.getTime() + (30 * 24 * 60 * 60 * 1000));
                    return fechaFin <= enTreintaDias && fechaFin >= ahora;
                  }).length}
                </p>
              </div>
              <div className="w-3 h-8 bg-orange-500 rounded"></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabla de contratos */}
      <Card>
        <CardHeader>
          <CardTitle>
            Lista de Contratos ({contratos.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Empleado</TableHead>
                  <TableHead>Tipo de Contrato</TableHead>
                  <TableHead>Fecha Inicio</TableHead>
                  <TableHead>Fecha Fin</TableHead>
                  <TableHead>Salario</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-8 w-16" /></TableCell>
                    </TableRow>
                  ))
                ) : contratos.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <div className="text-muted-foreground">
                        No hay contratos registrados
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  contratos.map((contrato) => (
                    <TableRow key={contrato.id} data-testid={`row-contrato-${contrato.id}`}>
                      <TableCell className="font-medium">
                        {contrato.empleado}
                      </TableCell>
                      <TableCell>
                        <Badge variant={tiposContrato[contrato.tipoContrato as keyof typeof tiposContrato]?.variant || 'default'}>
                          {tiposContrato[contrato.tipoContrato as keyof typeof tiposContrato]?.label || contrato.tipoContrato}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {new Date(contrato.fechaInicio).toLocaleDateString('es-VE')}
                      </TableCell>
                      <TableCell className="text-sm">
                        {contrato.fechaFin ? new Date(contrato.fechaFin).toLocaleDateString('es-VE') : 'Indefinido'}
                      </TableCell>
                      <TableCell className="text-sm font-medium">
                        {new Intl.NumberFormat('es-VE', {
                          style: 'currency',
                          currency: 'VES',
                          minimumFractionDigits: 2
                        }).format(contrato.salario)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={contrato.activo ? 'default' : 'secondary'}>
                          {contrato.activo ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" data-testid={`button-ver-contrato-${contrato.id}`}>
                          Ver Detalles
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
