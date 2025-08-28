import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { validarCedulaVenezolana, formatearCedula, validarCorreoElectronico } from '@/lib/validaciones';
import { TipoIdentificacion, EstadoEmpleado, TipoContrato } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';

interface ModalNuevoEmpleadoProps {
  abierto: boolean;
  onCerrar: () => void;
  onGuardar: (datos: any) => void;
  cargando: boolean;
  departamentos: any[];
}

const formularioInicial = {
  tipoIdentificacion: TipoIdentificacion.VENEZOLANO,
  numeroIdentificacion: '',
  nombres: '',
  apellidos: '',
  correoElectronico: '',
  telefono: '',
  fechaNacimiento: '',
  direccion: '',
  departamentoId: '',
  cargo: '',
  fechaIngreso: '',
  supervisorId: '',
  salarioBase: '',
  tienePeriodoPrueba: true,
};

export default function ModalNuevoEmpleado({ 
  abierto, 
  onCerrar, 
  onGuardar, 
  cargando, 
  departamentos 
}: ModalNuevoEmpleadoProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState(formularioInicial);
  const [errores, setErrores] = useState<Record<string, string>>({});

  const manejarCambio = (campo: string, valor: string | boolean) => {
    if (campo === 'numeroIdentificacion' && typeof valor === 'string') {
      valor = formatearCedula(valor);
    }
    
    setFormData(prev => ({ ...prev, [campo]: valor }));
    
    // Limpiar error del campo si existe
    if (errores[campo]) {
      setErrores(prev => ({ ...prev, [campo]: '' }));
    }
  };

  const validarFormulario = (): boolean => {
    const nuevosErrores: Record<string, string> = {};

    // Validaciones requeridas
    if (!formData.nombres.trim()) nuevosErrores.nombres = 'Los nombres son obligatorios';
    if (!formData.apellidos.trim()) nuevosErrores.apellidos = 'Los apellidos son obligatorios';
    if (!formData.numeroIdentificacion.trim()) {
      nuevosErrores.numeroIdentificacion = 'La cédula es obligatoria';
    } else if (!validarCedulaVenezolana(formData.numeroIdentificacion)) {
      nuevosErrores.numeroIdentificacion = 'Formato de cédula inválido (ej: V-12345678)';
    }
    if (!formData.correoElectronico.trim()) {
      nuevosErrores.correoElectronico = 'El correo es obligatorio';
    } else if (!validarCorreoElectronico(formData.correoElectronico)) {
      nuevosErrores.correoElectronico = 'Formato de correo inválido';
    }
    if (!formData.departamentoId) nuevosErrores.departamentoId = 'El departamento es obligatorio';
    if (!formData.cargo.trim()) nuevosErrores.cargo = 'El cargo es obligatorio';
    if (!formData.fechaIngreso) nuevosErrores.fechaIngreso = 'La fecha de ingreso es obligatoria';

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const manejarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validarFormulario()) {
      toast({
        title: "Errores de validación",
        description: "Por favor corrige los errores en el formulario",
        variant: "destructive",
      });
      return;
    }

    // Preparar datos para envío
    const datosEmpleado = {
      tipoIdentificacion: formData.tipoIdentificacion,
      numeroIdentificacion: formData.numeroIdentificacion.replace(/[^0-9]/g, ''),
      nombres: formData.nombres.trim(),
      apellidos: formData.apellidos.trim(),
      correoElectronico: formData.correoElectronico.trim(),
      telefono: formData.telefono.trim() || null,
      fechaNacimiento: formData.fechaNacimiento || null,
      direccion: formData.direccion.trim() || null,
      departamentoId: formData.departamentoId,
      cargo: formData.cargo.trim(),
      fechaIngreso: new Date(formData.fechaIngreso),
      supervisorId: formData.supervisorId || null,
      salarioBase: formData.salarioBase ? parseFloat(formData.salarioBase) : null,
      estado: formData.tienePeriodoPrueba ? EstadoEmpleado.PERIODO_PRUEBA : EstadoEmpleado.ACTIVO,
      fechaEgreso: null,
      motivoEgreso: null,
      datosAdicionales: {
        tienePeriodoPrueba: formData.tienePeriodoPrueba,
      },
    };

    onGuardar(datosEmpleado);
  };

  const manejarCerrar = () => {
    setFormData(formularioInicial);
    setErrores({});
    onCerrar();
  };

  return (
    <Dialog open={abierto} onOpenChange={manejarCerrar}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="modal-nuevo-empleado">
        <DialogHeader>
          <DialogTitle>Registrar Nuevo Empleado</DialogTitle>
        </DialogHeader>

        <form onSubmit={manejarSubmit} className="space-y-6">
          {/* Información Personal */}
          <div>
            <h4 className="text-md font-medium text-foreground mb-4">Información Personal</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nombres">Nombres *</Label>
                <Input
                  id="nombres"
                  value={formData.nombres}
                  onChange={(e) => manejarCambio('nombres', e.target.value)}
                  placeholder="Ej: Juan Carlos"
                  data-testid="input-nombres"
                />
                {errores.nombres && <p className="text-sm text-destructive mt-1">{errores.nombres}</p>}
              </div>
              
              <div>
                <Label htmlFor="apellidos">Apellidos *</Label>
                <Input
                  id="apellidos"
                  value={formData.apellidos}
                  onChange={(e) => manejarCambio('apellidos', e.target.value)}
                  placeholder="Ej: González Pérez"
                  data-testid="input-apellidos"
                />
                {errores.apellidos && <p className="text-sm text-destructive mt-1">{errores.apellidos}</p>}
              </div>

              <div>
                <Label>Tipo de Identificación</Label>
                <Select 
                  value={formData.tipoIdentificacion} 
                  onValueChange={(value) => manejarCambio('tipoIdentificacion', value)}
                >
                  <SelectTrigger data-testid="select-tipo-identificacion">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={TipoIdentificacion.VENEZOLANO}>Venezolano (V)</SelectItem>
                    <SelectItem value={TipoIdentificacion.EXTRANJERO}>Extranjero (E)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="cedula">Número de Identificación *</Label>
                <Input
                  id="cedula"
                  value={formData.numeroIdentificacion}
                  onChange={(e) => manejarCambio('numeroIdentificacion', e.target.value)}
                  placeholder="12345678"
                  data-testid="input-cedula"
                />
                {errores.numeroIdentificacion && (
                  <p className="text-sm text-destructive mt-1">{errores.numeroIdentificacion}</p>
                )}
              </div>

              <div>
                <Label htmlFor="correo">Correo Electrónico *</Label>
                <Input
                  id="correo"
                  type="email"
                  value={formData.correoElectronico}
                  onChange={(e) => manejarCambio('correoElectronico', e.target.value)}
                  placeholder="usuario@empresa.com"
                  data-testid="input-correo"
                />
                {errores.correoElectronico && (
                  <p className="text-sm text-destructive mt-1">{errores.correoElectronico}</p>
                )}
              </div>

              <div>
                <Label htmlFor="telefono">Teléfono</Label>
                <Input
                  id="telefono"
                  value={formData.telefono}
                  onChange={(e) => manejarCambio('telefono', e.target.value)}
                  placeholder="+58 414-123-4567"
                  data-testid="input-telefono"
                />
              </div>

              <div>
                <Label htmlFor="fechaNacimiento">Fecha de Nacimiento</Label>
                <Input
                  id="fechaNacimiento"
                  type="date"
                  value={formData.fechaNacimiento}
                  onChange={(e) => manejarCambio('fechaNacimiento', e.target.value)}
                  data-testid="input-fecha-nacimiento"
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="direccion">Dirección</Label>
                <Input
                  id="direccion"
                  value={formData.direccion}
                  onChange={(e) => manejarCambio('direccion', e.target.value)}
                  placeholder="Dirección completa"
                  data-testid="input-direccion"
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Información Laboral */}
          <div>
            <h4 className="text-md font-medium text-foreground mb-4">Información Laboral</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Departamento *</Label>
                <Select 
                  value={formData.departamentoId} 
                  onValueChange={(value) => manejarCambio('departamentoId', value)}
                >
                  <SelectTrigger data-testid="select-departamento">
                    <SelectValue placeholder="Seleccionar departamento" />
                  </SelectTrigger>
                  <SelectContent>
                    {departamentos.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id}>
                        {dept.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errores.departamentoId && (
                  <p className="text-sm text-destructive mt-1">{errores.departamentoId}</p>
                )}
              </div>

              <div>
                <Label htmlFor="cargo">Cargo *</Label>
                <Input
                  id="cargo"
                  value={formData.cargo}
                  onChange={(e) => manejarCambio('cargo', e.target.value)}
                  placeholder="Ej: Desarrollador Frontend"
                  data-testid="input-cargo"
                />
                {errores.cargo && <p className="text-sm text-destructive mt-1">{errores.cargo}</p>}
              </div>

              <div>
                <Label htmlFor="fechaIngreso">Fecha de Ingreso *</Label>
                <Input
                  id="fechaIngreso"
                  type="date"
                  value={formData.fechaIngreso}
                  onChange={(e) => manejarCambio('fechaIngreso', e.target.value)}
                  data-testid="input-fecha-ingreso"
                />
                {errores.fechaIngreso && (
                  <p className="text-sm text-destructive mt-1">{errores.fechaIngreso}</p>
                )}
              </div>

              <div>
                <Label htmlFor="salarioBase">Salario Base (Opcional)</Label>
                <Input
                  id="salarioBase"
                  type="number"
                  step="0.01"
                  value={formData.salarioBase}
                  onChange={(e) => manejarCambio('salarioBase', e.target.value)}
                  placeholder="0.00"
                  data-testid="input-salario"
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Período de Prueba */}
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="periodoPrueba"
                checked={formData.tienePeriodoPrueba}
                onCheckedChange={(checked) => manejarCambio('tienePeriodoPrueba', !!checked)}
                data-testid="checkbox-periodo-prueba"
              />
              <Label htmlFor="periodoPrueba" className="text-sm font-medium">
                Aplicar período de prueba
              </Label>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              El período de prueba estándar es de 90 días según la legislación venezolana
            </p>
          </div>

          {/* Botones */}
          <div className="flex items-center justify-end space-x-4 pt-4 border-t">
            <Button 
              type="button" 
              variant="outline" 
              onClick={manejarCerrar}
              disabled={cargando}
              data-testid="button-cancelar"
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={cargando}
              data-testid="button-guardar-empleado"
            >
              {cargando ? 'Registrando...' : 'Registrar Empleado'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
