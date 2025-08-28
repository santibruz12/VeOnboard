import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Eye, Edit } from 'lucide-react';
import ModalNuevoEmpleado from '@/components/Modales/ModalNuevoEmpleado';
import { useToast } from '@/hooks/use-toast';

interface Empleado {
  id: string;
  nombres: string;
  apellidos: string;
  correoElectronico: string;
  tipoIdentificacion: string;
  numeroIdentificacion: string;
  departamento: string;
  cargo: string;
  estado: string;
  fechaIngreso: string;
}

const estadosBadge = {
  'activo': 'default',
  'periodo_prueba': 'secondary',
  'inactivo': 'outline',
  'egresado': 'destructive'
} as const;

const estadosTexto = {
  'activo': 'Activo',
  'periodo_prueba': 'Período de Prueba',
  'inactivo': 'Inactivo',
  'egresado': 'Egresado'
} as const;

export default function Empleados() {
  const { toast } = useToast();
  const [modalAbierto, setModalAbierto] = useState(false);
  const [filtros, setFiltros] = useState({
    busqueda: '',
    departamento: '',
    estado: ''
  });

  const { data: empleados = [], isLoading } = useQuery<Empleado[]>({
    queryKey: ['/api/empleados'],
  });

  const { data: departamentos = [] } = useQuery<any[]>({
    queryKey: ['/api/departamentos'],
  });

  const mutacionCrearEmpleado = useMutation({
    mutationFn: async (datosEmpleado: any) => {
      await apiRequest('POST', '/api/empleados', datosEmpleado);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/empleados'] });
      toast({
        title: "Empleado registrado",
        description: "El empleado ha sido registrado exitosamente.",
      });
      setModalAbierto(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo registrar el empleado. Intente nuevamente.",
        variant: "destructive",
      });
    },
  });

  const empleadosFiltrados = empleados.filter(empleado => {
    const coincideBusqueda = !filtros.busqueda || 
      `${empleado.nombres} ${empleado.apellidos}`.toLowerCase().includes(filtros.busqueda.toLowerCase()) ||
      empleado.correoElectronico.toLowerCase().includes(filtros.busqueda.toLowerCase()) ||
      empleado.numeroIdentificacion.toLowerCase().includes(filtros.busqueda.toLowerCase());

    const coincideDepartamento = !filtros.departamento || empleado.departamento === filtros.departamento;
    const coincedeEstado = !filtros.estado || empleado.estado === filtros.estado;

    return coincideBusqueda && coincideDepartamento && coincedeEstado;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground" data-testid="titulo-empleados">
            Gestión de Empleados
          </h2>
          <p className="text-muted-foreground mt-1">
            Administra la información de todos los empleados
          </p>
        </div>
        <Button 
          onClick={() => setModalAbierto(true)}
          className="gap-2"
          data-testid="button-nuevo-empleado"
        >
          <Plus className="w-4 h-4" />
          Nuevo Empleado
        </Button>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Input
              placeholder="Buscar empleado..."
              value={filtros.busqueda}
              onChange={(e) => setFiltros(prev => ({ ...prev, busqueda: e.target.value }))}
              data-testid="input-buscar-empleado"
            />
            <Select 
              value={filtros.departamento} 
              onValueChange={(value) => setFiltros(prev => ({ ...prev, departamento: value }))}
            >
              <SelectTrigger data-testid="select-departamento">
                <SelectValue placeholder="Todos los departamentos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los departamentos</SelectItem>
                {departamentos.map((dept: any) => (
                  <SelectItem key={dept.id} value={dept.nombre}>
                    {dept.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select 
              value={filtros.estado} 
              onValueChange={(value) => setFiltros(prev => ({ ...prev, estado: value }))}
            >
              <SelectTrigger data-testid="select-estado">
                <SelectValue placeholder="Todos los estados" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los estados</SelectItem>
                <SelectItem value="activo">Activo</SelectItem>
                <SelectItem value="periodo_prueba">Período de Prueba</SelectItem>
                <SelectItem value="inactivo">Inactivo</SelectItem>
                <SelectItem value="egresado">Egresado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de empleados */}
      <Card>
        <CardHeader>
          <CardTitle>
            Empleados ({empleadosFiltrados.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Empleado</TableHead>
                  <TableHead>Cédula</TableHead>
                  <TableHead>Departamento</TableHead>
                  <TableHead>Cargo</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Fecha Ingreso</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-10 w-full" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-8 w-16" /></TableCell>
                    </TableRow>
                  ))
                ) : empleadosFiltrados.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <div className="text-muted-foreground">
                        {filtros.busqueda || filtros.departamento || filtros.estado 
                          ? 'No se encontraron empleados con los filtros aplicados' 
                          : 'No hay empleados registrados'
                        }
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  empleadosFiltrados.map((empleado) => (
                    <TableRow key={empleado.id} data-testid={`row-empleado-${empleado.id}`}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-sm font-medium">
                            {empleado.nombres[0]}{empleado.apellidos[0]}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">
                              {empleado.nombres} {empleado.apellidos}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {empleado.correoElectronico}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {empleado.tipoIdentificacion}-{empleado.numeroIdentificacion}
                      </TableCell>
                      <TableCell className="text-sm">
                        {empleado.departamento}
                      </TableCell>
                      <TableCell className="text-sm">
                        {empleado.cargo}
                      </TableCell>
                      <TableCell>
                        <Badge variant={estadosBadge[empleado.estado as keyof typeof estadosBadge]}>
                          {estadosTexto[empleado.estado as keyof typeof estadosTexto]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {new Date(empleado.fechaIngreso).toLocaleDateString('es-VE')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button variant="ghost" size="sm" data-testid={`button-ver-${empleado.id}`}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" data-testid={`button-editar-${empleado.id}`}>
                            <Edit className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Modal */}
      <ModalNuevoEmpleado
        abierto={modalAbierto}
        onCerrar={() => setModalAbierto(false)}
        onGuardar={(datos) => mutacionCrearEmpleado.mutate(datos)}
        cargando={mutacionCrearEmpleado.isPending}
        departamentos={departamentos as any[]}
      />
    </div>
  );
}
