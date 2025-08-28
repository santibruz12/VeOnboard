import { 
  Usuario, 
  InsertarUsuario, 
  Empleado, 
  InsertarEmpleado,
  Departamento,
  InsertarDepartamento,
  Contrato,
  InsertarContrato,
  PeriodoPrueba,
  InsertarPeriodoPrueba,
  ProcesoEgreso,
  InsertarProcesoEgreso,
  RegistroAuditoria,
  RolSistema,
  TipoIdentificacion,
  EstadoEmpleado,
  TipoContrato
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Operaciones de usuarios
  obtenerUsuario(id: string): Promise<Usuario | undefined>;
  obtenerUsuarioPorCorreo(correo: string): Promise<Usuario | undefined>;
  crearUsuario(usuario: InsertarUsuario): Promise<Usuario>;
  actualizarUltimoAcceso(id: string): Promise<void>;

  // Operaciones de departamentos
  obtenerDepartamentos(): Promise<Departamento[]>;
  obtenerDepartamento(id: string): Promise<Departamento | undefined>;
  crearDepartamento(departamento: InsertarDepartamento): Promise<Departamento>;

  // Operaciones de empleados
  obtenerEmpleados(): Promise<Empleado[]>;
  obtenerEmpleado(id: string): Promise<Empleado | undefined>;
  crearEmpleado(empleado: InsertarEmpleado): Promise<Empleado>;
  actualizarEmpleado(id: string, datos: Partial<Empleado>): Promise<Empleado | undefined>;
  obtenerEmpleadosPorDepartamento(departamentoId: string): Promise<Empleado[]>;
  obtenerEmpleadosActivosConPeriodoPrueba(): Promise<Empleado[]>;

  // Operaciones de contratos
  obtenerContratos(): Promise<Contrato[]>;
  obtenerContrato(id: string): Promise<Contrato | undefined>;
  crearContrato(contrato: InsertarContrato): Promise<Contrato>;
  obtenerContratosPorEmpleado(empleadoId: string): Promise<Contrato[]>;

  // Operaciones de períodos de prueba
  obtenerPeriodosPrueba(): Promise<PeriodoPrueba[]>;
  obtenerPeriodoPrueba(id: string): Promise<PeriodoPrueba | undefined>;
  crearPeriodoPrueba(periodo: InsertarPeriodoPrueba): Promise<PeriodoPrueba>;
  obtenerPeriodosPruebaVenciendo(): Promise<PeriodoPrueba[]>;

  // Operaciones de egresos
  obtenerProcesosEgreso(): Promise<ProcesoEgreso[]>;
  obtenerProcesoEgreso(id: string): Promise<ProcesoEgreso | undefined>;
  crearProcesoEgreso(proceso: InsertarProcesoEgreso): Promise<ProcesoEgreso>;

  // Operaciones de auditoría
  registrarAuditoria(registro: Omit<RegistroAuditoria, 'id' | 'fechaAccion'>): Promise<void>;
}

export class MemStorage implements IStorage {
  private usuarios: Map<string, Usuario> = new Map();
  private departamentos: Map<string, Departamento> = new Map();
  private empleados: Map<string, Empleado> = new Map();
  private contratos: Map<string, Contrato> = new Map();
  private periodosPrueba: Map<string, PeriodoPrueba> = new Map();
  private procesosEgreso: Map<string, ProcesoEgreso> = new Map();
  private registrosAuditoria: Map<string, RegistroAuditoria> = new Map();

  constructor() {
    this.inicializarDatosPrueba();
  }

  private inicializarDatosPrueba() {
    // Usuario administrador inicial con ID fijo para pruebas
    const adminId = "admin-id-fixed";
    const usuarioAdmin: Usuario = {
      id: adminId,
      correoElectronico: "admin@onboard-hhrr.com",
      contrasena: "admin123", // En producción sería hasheada
      rol: RolSistema.GERENTE_RRHH,
      nombres: "María",
      apellidos: "García",
      activo: true,
      fechaCreacion: new Date(),
      ultimoAcceso: null,
    };
    this.usuarios.set(adminId, usuarioAdmin);

    // Departamentos iniciales
    const deptRRHH = this.crearDepartamentoInterno("Recursos Humanos", "Gestión del talento humano");
    const deptTech = this.crearDepartamentoInterno("Tecnología", "Desarrollo y sistemas");
    const deptVentas = this.crearDepartamentoInterno("Ventas", "Comercialización y ventas");
    const deptMarketing = this.crearDepartamentoInterno("Marketing", "Mercadeo y comunicación");
  }

  private crearDepartamentoInterno(nombre: string, descripcion: string): Departamento {
    const id = randomUUID();
    const dept: Departamento = {
      id,
      nombre,
      descripcion,
      supervisorId: null,
      activo: true,
      fechaCreacion: new Date(),
    };
    this.departamentos.set(id, dept);
    return dept;
  }

  // Implementación de operaciones de usuarios
  async obtenerUsuario(id: string): Promise<Usuario | undefined> {
    return this.usuarios.get(id);
  }

  async obtenerUsuarioPorCorreo(correo: string): Promise<Usuario | undefined> {
    return Array.from(this.usuarios.values()).find(u => u.correoElectronico === correo);
  }

  async crearUsuario(usuario: InsertarUsuario): Promise<Usuario> {
    const id = randomUUID();
    const nuevoUsuario: Usuario = {
      id,
      correoElectronico: usuario.correoElectronico,
      contrasena: usuario.contrasena,
      rol: usuario.rol as RolSistema,
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      activo: usuario.activo ?? true,
      fechaCreacion: new Date(),
      ultimoAcceso: null,
    };
    this.usuarios.set(id, nuevoUsuario);
    return nuevoUsuario;
  }

  async actualizarUltimoAcceso(id: string): Promise<void> {
    const usuario = this.usuarios.get(id);
    if (usuario) {
      usuario.ultimoAcceso = new Date();
    }
  }

  // Implementación de operaciones de departamentos
  async obtenerDepartamentos(): Promise<Departamento[]> {
    return Array.from(this.departamentos.values()).filter(d => d.activo);
  }

  async obtenerDepartamento(id: string): Promise<Departamento | undefined> {
    return this.departamentos.get(id);
  }

  async crearDepartamento(departamento: InsertarDepartamento): Promise<Departamento> {
    const id = randomUUID();
    const nuevoDepartamento: Departamento = {
      ...departamento,
      id,
      activo: departamento.activo ?? true,
      descripcion: departamento.descripcion ?? null,
      supervisorId: departamento.supervisorId ?? null,
      fechaCreacion: new Date(),
    };
    this.departamentos.set(id, nuevoDepartamento);
    return nuevoDepartamento;
  }

  // Implementación de operaciones de empleados
  async obtenerEmpleados(): Promise<Empleado[]> {
    return Array.from(this.empleados.values());
  }

  async obtenerEmpleado(id: string): Promise<Empleado | undefined> {
    return this.empleados.get(id);
  }

  async crearEmpleado(empleado: InsertarEmpleado): Promise<Empleado> {
    const id = randomUUID();
    const nuevoEmpleado: Empleado = {
      ...empleado,
      id,
      estado: (empleado.estado as EstadoEmpleado) ?? EstadoEmpleado.ACTIVO,
      telefono: empleado.telefono ?? null,
      fechaNacimiento: empleado.fechaNacimiento ?? null,
      direccion: empleado.direccion ?? null,
      supervisorId: empleado.supervisorId ?? null,
      salarioBase: empleado.salarioBase ?? null,
      fechaEgreso: empleado.fechaEgreso ?? null,
      motivoEgreso: empleado.motivoEgreso ?? null,
      datosAdicionales: empleado.datosAdicionales ?? null,
      fechaCreacion: new Date(),
      fechaActualizacion: new Date(),
    };
    this.empleados.set(id, nuevoEmpleado);
    return nuevoEmpleado;
  }

  async actualizarEmpleado(id: string, datos: Partial<Empleado>): Promise<Empleado | undefined> {
    const empleado = this.empleados.get(id);
    if (!empleado) return undefined;

    const empleadoActualizado = {
      ...empleado,
      ...datos,
      fechaActualizacion: new Date(),
    };
    this.empleados.set(id, empleadoActualizado);
    return empleadoActualizado;
  }

  async obtenerEmpleadosPorDepartamento(departamentoId: string): Promise<Empleado[]> {
    return Array.from(this.empleados.values()).filter(e => e.departamentoId === departamentoId);
  }

  async obtenerEmpleadosActivosConPeriodoPrueba(): Promise<Empleado[]> {
    return Array.from(this.empleados.values()).filter(e => e.estado === EstadoEmpleado.PERIODO_PRUEBA);
  }

  // Implementación de operaciones de contratos
  async obtenerContratos(): Promise<Contrato[]> {
    return Array.from(this.contratos.values());
  }

  async obtenerContrato(id: string): Promise<Contrato | undefined> {
    return this.contratos.get(id);
  }

  async crearContrato(contrato: InsertarContrato): Promise<Contrato> {
    const id = randomUUID();
    const nuevoContrato: Contrato = {
      id,
      empleadoId: contrato.empleadoId,
      tipoContrato: contrato.tipoContrato as TipoContrato,
      fechaInicio: contrato.fechaInicio,
      fechaFin: contrato.fechaFin ?? null,
      salario: contrato.salario,
      beneficios: contrato.beneficios ?? null,
      clausulasEspeciales: contrato.clausulasEspeciales ?? null,
      activo: contrato.activo ?? true,
      aprobadoPor: null,
      fechaAprobacion: null,
      fechaCreacion: new Date(),
    };
    this.contratos.set(id, nuevoContrato);
    return nuevoContrato;
  }

  async obtenerContratosPorEmpleado(empleadoId: string): Promise<Contrato[]> {
    return Array.from(this.contratos.values()).filter(c => c.empleadoId === empleadoId);
  }

  // Implementación de operaciones de períodos de prueba
  async obtenerPeriodosPrueba(): Promise<PeriodoPrueba[]> {
    return Array.from(this.periodosPrueba.values());
  }

  async obtenerPeriodoPrueba(id: string): Promise<PeriodoPrueba | undefined> {
    return this.periodosPrueba.get(id);
  }

  async crearPeriodoPrueba(periodo: InsertarPeriodoPrueba): Promise<PeriodoPrueba> {
    const id = randomUUID();
    const nuevoPeriodo: PeriodoPrueba = {
      ...periodo,
      id,
      fechaFinReal: null,
      evaluacionSupervisor: null,
      resultadoFinal: null,
      comentarios: null,
      evaluadoPor: null,
      fechaEvaluacion: null,
      fechaCreacion: new Date(),
    };
    this.periodosPrueba.set(id, nuevoPeriodo);
    return nuevoPeriodo;
  }

  async obtenerPeriodosPruebaVenciendo(): Promise<PeriodoPrueba[]> {
    const ahora = new Date();
    const enUnaSemanaMilisegundos = 7 * 24 * 60 * 60 * 1000;
    const fechaLimite = new Date(ahora.getTime() + enUnaSemanaMilisegundos);

    return Array.from(this.periodosPrueba.values()).filter(p => 
      p.fechaFinPrevista <= fechaLimite && !p.fechaFinReal
    );
  }

  // Implementación de operaciones de egresos
  async obtenerProcesosEgreso(): Promise<ProcesoEgreso[]> {
    return Array.from(this.procesosEgreso.values());
  }

  async obtenerProcesoEgreso(id: string): Promise<ProcesoEgreso | undefined> {
    return this.procesosEgreso.get(id);
  }

  async crearProcesoEgreso(proceso: InsertarProcesoEgreso): Promise<ProcesoEgreso> {
    const id = randomUUID();
    const nuevoProceso: ProcesoEgreso = {
      ...proceso,
      id,
      motivoDetallado: proceso.motivoDetallado ?? null,
      fechaEgresoEfectiva: proceso.fechaEgresoEfectiva ?? null,
      checklistCompletado: proceso.checklistCompletado ?? null,
      estadoProceso: proceso.estadoProceso ?? 'iniciado',
      fechaSolicitud: new Date(),
      aprobadoPor: null,
      fechaCreacion: new Date(),
    };
    this.procesosEgreso.set(id, nuevoProceso);
    return nuevoProceso;
  }

  // Implementación de auditoría
  async registrarAuditoria(registro: Omit<RegistroAuditoria, 'id' | 'fechaAccion'>): Promise<void> {
    const id = randomUUID();
    const nuevoRegistro: RegistroAuditoria = {
      ...registro,
      id,
      fechaAccion: new Date(),
    };
    this.registrosAuditoria.set(id, nuevoRegistro);
  }
}

export const storage = new MemStorage();
