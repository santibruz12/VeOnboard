import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, decimal, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enum para tipos de identificación
export enum TipoIdentificacion {
  VENEZOLANO = 'V',
  EXTRANJERO = 'E'
}

// Enum para roles del sistema
export enum RolSistema {
  GERENTE_RRHH = 'gerente_rrhh',
  ADMIN_RRHH = 'admin_rrhh',
  ESPECIALISTA_RRHH = 'especialista_rrhh',
  SUPERVISOR = 'supervisor',
  EMPLEADO_CAPTACION = 'empleado_captacion',
  CONSULTA = 'consulta'
}

// Enum para tipos de contrato
export enum TipoContrato {
  INDEFINIDO = 'indefinido',
  DETERMINADO = 'determinado',
  OBRA = 'obra',
  PASANTIA = 'pasantia'
}

// Enum para estados de empleado
export enum EstadoEmpleado {
  ACTIVO = 'activo',
  PERIODO_PRUEBA = 'periodo_prueba',
  INACTIVO = 'inactivo',
  EGRESADO = 'egresado'
}

// Tabla de usuarios del sistema
export const usuarios = pgTable("usuarios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  correoElectronico: text("correo_electronico").notNull().unique(),
  contrasena: text("contrasena").notNull(),
  rol: text("rol").notNull().$type<RolSistema>(),
  nombres: text("nombres").notNull(),
  apellidos: text("apellidos").notNull(),
  activo: boolean("activo").default(true).notNull(),
  fechaCreacion: timestamp("fecha_creacion").defaultNow().notNull(),
  ultimoAcceso: timestamp("ultimo_acceso"),
});

// Tabla de departamentos
export const departamentos = pgTable("departamentos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nombre: text("nombre").notNull().unique(),
  descripcion: text("descripcion"),
  supervisorId: varchar("supervisor_id"),
  activo: boolean("activo").default(true).notNull(),
  fechaCreacion: timestamp("fecha_creacion").defaultNow().notNull(),
});

// Tabla de empleados
export const empleados = pgTable("empleados", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tipoIdentificacion: text("tipo_identificacion").notNull().$type<TipoIdentificacion>(),
  numeroIdentificacion: text("numero_identificacion").notNull(),
  nombres: text("nombres").notNull(),
  apellidos: text("apellidos").notNull(),
  correoElectronico: text("correo_electronico").notNull().unique(),
  telefono: text("telefono"),
  fechaNacimiento: timestamp("fecha_nacimiento"),
  direccion: text("direccion"),
  departamentoId: varchar("departamento_id").notNull(),
  cargo: text("cargo").notNull(),
  fechaIngreso: timestamp("fecha_ingreso").notNull(),
  supervisorId: varchar("supervisor_id"),
  salarioBase: decimal("salario_base", { precision: 10, scale: 2 }),
  estado: text("estado").notNull().$type<EstadoEmpleado>().default(EstadoEmpleado.ACTIVO),
  fechaEgreso: timestamp("fecha_egreso"),
  motivoEgreso: text("motivo_egreso"),
  datosAdicionales: jsonb("datos_adicionales"),
  fechaCreacion: timestamp("fecha_creacion").defaultNow().notNull(),
  fechaActualizacion: timestamp("fecha_actualizacion").defaultNow().notNull(),
});

// Tabla de contratos
export const contratos = pgTable("contratos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  empleadoId: varchar("empleado_id").references(() => empleados.id).notNull(),
  tipoContrato: text("tipo_contrato").notNull().$type<TipoContrato>(),
  fechaInicio: timestamp("fecha_inicio").notNull(),
  fechaFin: timestamp("fecha_fin"),
  salario: decimal("salario", { precision: 10, scale: 2 }).notNull(),
  beneficios: jsonb("beneficios"),
  clausulasEspeciales: text("clausulas_especiales"),
  activo: boolean("activo").default(true).notNull(),
  aprobadoPor: varchar("aprobado_por").references(() => usuarios.id),
  fechaAprobacion: timestamp("fecha_aprobacion"),
  fechaCreacion: timestamp("fecha_creacion").defaultNow().notNull(),
});

// Tabla de períodos de prueba
export const periodosPrueba = pgTable("periodos_prueba", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  empleadoId: varchar("empleado_id").references(() => empleados.id).notNull(),
  fechaInicio: timestamp("fecha_inicio").notNull(),
  fechaFinPrevista: timestamp("fecha_fin_prevista").notNull(),
  fechaFinReal: timestamp("fecha_fin_real"),
  evaluacionSupervisor: jsonb("evaluacion_supervisor"),
  resultadoFinal: text("resultado_final"), // 'aprobado', 'rechazado', 'pendiente'
  comentarios: text("comentarios"),
  evaluadoPor: varchar("evaluado_por").references(() => usuarios.id),
  fechaEvaluacion: timestamp("fecha_evaluacion"),
  fechaCreacion: timestamp("fecha_creacion").defaultNow().notNull(),
});

// Tabla de procesos de egreso
export const procesosEgreso = pgTable("procesos_egreso", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  empleadoId: varchar("empleado_id").references(() => empleados.id).notNull(),
  tipoEgreso: text("tipo_egreso").notNull(), // 'voluntario', 'despido', 'jubilacion', 'fin_contrato'
  motivoDetallado: text("motivo_detallado"),
  fechaSolicitud: timestamp("fecha_solicitud").defaultNow().notNull(),
  fechaEgresoEfectiva: timestamp("fecha_egreso_efectiva"),
  checklistCompletado: jsonb("checklist_completado"),
  aprobadoPor: varchar("aprobado_por").references(() => usuarios.id),
  estadoProceso: text("estado_proceso").default('iniciado').notNull(), // 'iniciado', 'en_proceso', 'completado'
  fechaCreacion: timestamp("fecha_creacion").defaultNow().notNull(),
});

// Tabla de auditoría
export const registrosAuditoria = pgTable("registros_auditoria", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  usuarioId: varchar("usuario_id").references(() => usuarios.id).notNull(),
  entidad: text("entidad").notNull(), // 'empleado', 'contrato', 'periodo_prueba', etc.
  entidadId: varchar("entidad_id").notNull(),
  accion: text("accion").notNull(), // 'crear', 'actualizar', 'eliminar'
  datosAnteriores: jsonb("datos_anteriores"),
  datosNuevos: jsonb("datos_nuevos"),
  descripcion: text("descripcion"),
  fechaAccion: timestamp("fecha_accion").defaultNow().notNull(),
});

// Esquemas de inserción y tipos
export const insertarUsuarioSchema = createInsertSchema(usuarios).omit({
  id: true,
  fechaCreacion: true,
  ultimoAcceso: true,
});

export const insertarDepartamentoSchema = createInsertSchema(departamentos).omit({
  id: true,
  fechaCreacion: true,
});

export const insertarEmpleadoSchema = createInsertSchema(empleados).omit({
  id: true,
  fechaCreacion: true,
  fechaActualizacion: true,
});

export const insertarContratoSchema = createInsertSchema(contratos).omit({
  id: true,
  fechaCreacion: true,
  aprobadoPor: true,
  fechaAprobacion: true,
});

export const insertarPeriodoPruebaSchema = createInsertSchema(periodosPrueba).omit({
  id: true,
  fechaCreacion: true,
  fechaFinReal: true,
  evaluacionSupervisor: true,
  resultadoFinal: true,
  evaluadoPor: true,
  fechaEvaluacion: true,
});

export const insertarProcesoEgresoSchema = createInsertSchema(procesosEgreso).omit({
  id: true,
  fechaCreacion: true,
  fechaSolicitud: true,
  aprobadoPor: true,
});

// Tipos inferidos
export type Usuario = typeof usuarios.$inferSelect;
export type InsertarUsuario = z.infer<typeof insertarUsuarioSchema>;

export type Departamento = typeof departamentos.$inferSelect;
export type InsertarDepartamento = z.infer<typeof insertarDepartamentoSchema>;

export type Empleado = typeof empleados.$inferSelect;
export type InsertarEmpleado = z.infer<typeof insertarEmpleadoSchema>;

export type Contrato = typeof contratos.$inferSelect;
export type InsertarContrato = z.infer<typeof insertarContratoSchema>;

export type PeriodoPrueba = typeof periodosPrueba.$inferSelect;
export type InsertarPeriodoPrueba = z.infer<typeof insertarPeriodoPruebaSchema>;

export type ProcesoEgreso = typeof procesosEgreso.$inferSelect;
export type InsertarProcesoEgreso = z.infer<typeof insertarProcesoEgresoSchema>;

export type RegistroAuditoria = typeof registrosAuditoria.$inferSelect;
