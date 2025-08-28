import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  BarChart3, 
  Download, 
  Users, 
  TrendingUp, 
  Calendar,
  FileText,
  PieChart,
  Activity
} from 'lucide-react';
import { useState } from 'react';

interface EstadisticasReporte {
  empleadosActivos: number;
  nuevosIngresos: number;
  egresos: number;
  periodosPrueba: number;
  rotacionMensual: number;
  distribucionDepartamentos: { departamento: string; cantidad: number }[];
  tendenciaIngresos: { mes: string; ingresos: number; egresos: number }[];
}

const tiposReporte = [
  { value: 'empleados', label: 'Reporte de Empleados', icono: Users },
  { value: 'contratos', label: 'Reporte de Contratos', icono: FileText },
  { value: 'rotacion', label: 'Análisis de Rotación', icono: Activity },
  { value: 'departamentos', label: 'Distribución por Departamentos', icono: PieChart }
];

const periodosReporte = [
  { value: 'ultimo_mes', label: 'Último Mes' },
  { value: 'ultimo_trimestre', label: 'Último Trimestre' },
  { value: 'ultimo_semestre', label: 'Último Semestre' },
  { value: 'ultimo_ano', label: 'Último Año' }
];

export default function Reportes() {
  const [filtros, setFiltros] = useState({
    tipoReporte: 'empleados',
    periodo: 'ultimo_mes',
    departamento: ''
  });

  const { data: estadisticas, isLoading } = useQuery<EstadisticasReporte>({
    queryKey: ['/api/estadisticas/dashboard'],
  });

  const { data: departamentos = [] } = useQuery<any[]>({
    queryKey: ['/api/departamentos'],
  });

  const generarReporte = (tipo: string) => {
    // En producción esto generaría y descargaría el reporte real
    console.log(`Generando reporte de tipo: ${tipo} para período: ${filtros.periodo}`);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground" data-testid="titulo-reportes">
            Reportes y Análisis
          </h2>
          <p className="text-muted-foreground mt-1">
            Genera reportes personalizados y analiza métricas de RRHH
          </p>
        </div>
        <Button 
          className="gap-2" 
          onClick={() => generarReporte(filtros.tipoReporte)}
          data-testid="button-generar-reporte"
        >
          <Download className="w-4 h-4" />
          Generar Reporte
        </Button>
      </div>

      {/* Filtros de Reporte */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Configuración de Reporte
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Tipo de Reporte
              </label>
              <Select 
                value={filtros.tipoReporte} 
                onValueChange={(value) => setFiltros(prev => ({ ...prev, tipoReporte: value }))}
              >
                <SelectTrigger data-testid="select-tipo-reporte">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {tiposReporte.map(tipo => (
                    <SelectItem key={tipo.value} value={tipo.value}>
                      {tipo.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Período
              </label>
              <Select 
                value={filtros.periodo} 
                onValueChange={(value) => setFiltros(prev => ({ ...prev, periodo: value }))}
              >
                <SelectTrigger data-testid="select-periodo-reporte">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {periodosReporte.map(periodo => (
                    <SelectItem key={periodo.value} value={periodo.value}>
                      {periodo.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Departamento (Opcional)
              </label>
              <Select 
                value={filtros.departamento} 
                onValueChange={(value) => setFiltros(prev => ({ ...prev, departamento: value }))}
              >
                <SelectTrigger data-testid="select-departamento-reporte">
                  <SelectValue placeholder="Todos los departamentos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos los departamentos</SelectItem>
                  {departamentos.map((dept: any) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Métricas Generales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card data-testid="card-empleados-activos-reporte">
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
            <p className="text-xs text-muted-foreground mt-2">Total empleados activos</p>
          </CardContent>
        </Card>

        <Card data-testid="card-nuevos-ingresos-reporte">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Nuevos Ingresos</p>
                <p className="text-2xl font-bold text-foreground">
                  {estadisticas?.nuevosIngresos || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-accent" />
              </div>
            </div>
            <p className="text-xs text-accent mt-2">En el período seleccionado</p>
          </CardContent>
        </Card>

        <Card data-testid="card-periodos-prueba-reporte">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Períodos de Prueba</p>
                <p className="text-2xl font-bold text-foreground">
                  {estadisticas?.periodosPrueba || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <p className="text-xs text-orange-600 mt-2">Activos actualmente</p>
          </CardContent>
        </Card>

        <Card data-testid="card-rotacion-reporte">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Rotación</p>
                <p className="text-2xl font-bold text-foreground">
                  {estadisticas?.rotacionMensual || 0}%
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <p className="text-xs text-red-600 mt-2">Índice mensual</p>
          </CardContent>
        </Card>
      </div>

      {/* Sección de Reportes Disponibles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card data-testid="card-reportes-disponibles">
          <CardHeader>
            <CardTitle>Reportes Disponibles</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {tiposReporte.map((tipo) => {
              const IconoTipo = tipo.icono;
              return (
                <div key={tipo.value} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                      <IconoTipo className="w-4 h-4 text-primary" />
                    </div>
                    <span className="font-medium text-foreground">{tipo.label}</span>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => generarReporte(tipo.value)}
                    data-testid={`button-generar-${tipo.value}`}
                  >
                    Generar
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card data-testid="card-exportar-datos">
          <CardHeader>
            <CardTitle>Exportar Datos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm text-muted-foreground">
              Exporta datos específicos en diferentes formatos para análisis externos.
            </div>
            <div className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full justify-start gap-2"
                data-testid="button-exportar-excel"
              >
                <FileText className="w-4 h-4" />
                Exportar a Excel
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start gap-2"
                data-testid="button-exportar-pdf"
              >
                <Download className="w-4 h-4" />
                Exportar a PDF
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos y Análisis */}
      <Card data-testid="card-analisis-tendencias">
        <CardHeader>
          <CardTitle>Análisis de Tendencias</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center border-2 border-dashed border-muted rounded-lg">
            <div className="text-center">
              <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground text-lg font-medium">
                Gráficos de Tendencias
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Los gráficos interactivos se mostrarán aquí una vez que selecciones un reporte específico
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
