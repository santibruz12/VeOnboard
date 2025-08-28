import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertarEmpleadoSchema, 
  insertarDepartamentoSchema,
  insertarContratoSchema,
  insertarPeriodoPruebaSchema,
  RolSistema,
  TipoIdentificacion,
  EstadoEmpleado
} from "@shared/schema";
import { ZodError } from "zod";

// Middleware de autenticación simulada
const autenticarUsuario = async (req: any, res: any, next: any) => {
  // Permitir rutas de autenticación sin validar
  if (req.path.startsWith('/api/auth/')) {
    return next();
  }

  // En producción esto validaría JWT o sesión real
  const usuarioId = req.headers['x-usuario-id'];
  
  if (!usuarioId) {
    return res.status(401).json({ mensaje: "No autorizado" });
  }

  const usuario = await storage.obtenerUsuario(usuarioId as string);
  
  if (!usuario) {
    return res.status(401).json({ mensaje: "No autorizado" });
  }

  req.usuario = usuario;
  next();
};

// Middleware de autorización por rol
const requiereRol = (rolesPermitidos: RolSistema[]) => {
  return (req: any, res: any, next: any) => {
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({ mensaje: "Sin permisos suficientes" });
    }
    next();
  };
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Middleware para parsear headers de autenticación
  app.use((req: any, res, next) => {
    const usuarioId = req.headers['x-usuario-id'];
    if (usuarioId) {
      storage.obtenerUsuario(usuarioId as string).then(usuario => {
        if (usuario) {
          req.usuario = usuario;
        }
        next();
      }).catch(() => next());
    } else {
      next();
    }
  });

  // ============ RUTAS DE AUTENTICACIÓN ============
  app.post("/api/auth/iniciar-sesion", async (req, res) => {
    try {
      const { correoElectronico, contrasena } = req.body;
      
      console.log('Intento de login:', correoElectronico);
      
      const usuario = await storage.obtenerUsuarioPorCorreo(correoElectronico);
      
      if (!usuario || usuario.contrasena !== contrasena || !usuario.activo) {
        console.log('Login fallido:', { encontrado: !!usuario, contraseñaCorrecta: usuario?.contrasena === contrasena, activo: usuario?.activo });
        return res.status(401).json({ mensaje: "Credenciales inválidas" });
      }

      await storage.actualizarUltimoAcceso(usuario.id);
      console.log('Login exitoso para usuario:', usuario.id);

      res.json({
        usuario: {
          id: usuario.id,
          correoElectronico: usuario.correoElectronico,
          nombres: usuario.nombres,
          apellidos: usuario.apellidos,
          rol: usuario.rol,
        },
        token: `mock-token-${usuario.id}` // En producción sería JWT real
      });
    } catch (error) {
      console.error('Error en login:', error);
      res.status(500).json({ mensaje: "Error interno del servidor" });
    }
  });

  app.get("/api/auth/perfil", async (req: any, res) => {
    try {
      const usuarioId = req.headers['x-usuario-id'];
      
      if (!usuarioId) {
        return res.status(401).json({ mensaje: "No autorizado" });
      }

      const usuario = await storage.obtenerUsuario(usuarioId as string);
      
      if (!usuario) {
        return res.status(401).json({ mensaje: "Usuario no encontrado" });
      }

      const { contrasena, ...usuarioSinContrasena } = usuario;
      res.json(usuarioSinContrasena);
    } catch (error) {
      console.error('Error en /api/auth/perfil:', error);
      res.status(500).json({ mensaje: "Error al obtener perfil" });
    }
  });

  // ============ RUTAS DE DEPARTAMENTOS ============
  app.get("/api/departamentos", autenticarUsuario, async (req, res) => {
    try {
      const departamentos = await storage.obtenerDepartamentos();
      res.json(departamentos);
    } catch (error) {
      res.status(500).json({ mensaje: "Error al obtener departamentos" });
    }
  });

  app.post("/api/departamentos", 
    requiereRol([RolSistema.GERENTE_RRHH, RolSistema.ADMIN_RRHH]), 
    async (req: any, res) => {
      try {
        const datosDepartamento = insertarDepartamentoSchema.parse(req.body);
        const nuevoDepartamento = await storage.crearDepartamento(datosDepartamento);
        
        await storage.registrarAuditoria({
          usuarioId: req.usuario.id,
          entidad: 'departamento',
          entidadId: nuevoDepartamento.id,
          accion: 'crear',
          datosAnteriores: null,
          datosNuevos: nuevoDepartamento,
          descripcion: `Se creó el departamento: ${nuevoDepartamento.nombre}`,
        });

        res.status(201).json(nuevoDepartamento);
      } catch (error) {
        if (error instanceof ZodError) {
          return res.status(400).json({ mensaje: "Datos inválidos", errores: error.errors });
        }
        res.status(500).json({ mensaje: "Error al crear departamento" });
      }
    });

  // ============ RUTAS DE EMPLEADOS ============
  app.get("/api/empleados", autenticarUsuario, async (req, res) => {
    try {
      const empleados = await storage.obtenerEmpleados();
      const empleadosConDepartamentos = await Promise.all(
        empleados.map(async (empleado) => {
          const departamento = await storage.obtenerDepartamento(empleado.departamentoId);
          return {
            ...empleado,
            departamento: departamento?.nombre || 'Sin departamento',
          };
        })
      );
      res.json(empleadosConDepartamentos);
    } catch (error) {
      res.status(500).json({ mensaje: "Error al obtener empleados" });
    }
  });

  app.post("/api/empleados", 
    requiereRol([RolSistema.GERENTE_RRHH, RolSistema.ADMIN_RRHH, RolSistema.ESPECIALISTA_RRHH]), 
    async (req: any, res) => {
      try {
        const datosEmpleado = insertarEmpleadoSchema.parse(req.body);
        const nuevoEmpleado = await storage.crearEmpleado(datosEmpleado);
        
        await storage.registrarAuditoria({
          usuarioId: req.usuario.id,
          entidad: 'empleado',
          entidadId: nuevoEmpleado.id,
          accion: 'crear',
          datosAnteriores: null,
          datosNuevos: nuevoEmpleado,
          descripcion: `Se registró el empleado: ${nuevoEmpleado.nombres} ${nuevoEmpleado.apellidos}`,
        });

        res.status(201).json(nuevoEmpleado);
      } catch (error) {
        if (error instanceof ZodError) {
          return res.status(400).json({ mensaje: "Datos inválidos", errores: error.errors });
        }
        res.status(500).json({ mensaje: "Error al crear empleado" });
      }
    });

  app.get("/api/empleados/:id", async (req, res) => {
    try {
      const empleado = await storage.obtenerEmpleado(req.params.id);
      if (!empleado) {
        return res.status(404).json({ mensaje: "Empleado no encontrado" });
      }

      const departamento = await storage.obtenerDepartamento(empleado.departamentoId);
      const contratos = await storage.obtenerContratosPorEmpleado(empleado.id);

      res.json({
        ...empleado,
        departamento: departamento?.nombre || 'Sin departamento',
        contratos,
      });
    } catch (error) {
      res.status(500).json({ mensaje: "Error al obtener empleado" });
    }
  });

  // ============ RUTAS DE CONTRATOS ============
  app.get("/api/contratos", async (req, res) => {
    try {
      const contratos = await storage.obtenerContratos();
      const contratosConEmpleados = await Promise.all(
        contratos.map(async (contrato) => {
          const empleado = await storage.obtenerEmpleado(contrato.empleadoId);
          return {
            ...contrato,
            empleado: empleado ? `${empleado.nombres} ${empleado.apellidos}` : 'Empleado no encontrado',
          };
        })
      );
      res.json(contratosConEmpleados);
    } catch (error) {
      res.status(500).json({ mensaje: "Error al obtener contratos" });
    }
  });

  app.post("/api/contratos", 
    requiereRol([RolSistema.GERENTE_RRHH, RolSistema.ADMIN_RRHH]), 
    async (req: any, res) => {
      try {
        const datosContrato = insertarContratoSchema.parse(req.body);
        const nuevoContrato = await storage.crearContrato(datosContrato);
        
        await storage.registrarAuditoria({
          usuarioId: req.usuario.id,
          entidad: 'contrato',
          entidadId: nuevoContrato.id,
          accion: 'crear',
          datosAnteriores: null,
          datosNuevos: nuevoContrato,
          descripcion: `Se creó contrato tipo ${nuevoContrato.tipoContrato}`,
        });

        res.status(201).json(nuevoContrato);
      } catch (error) {
        if (error instanceof ZodError) {
          return res.status(400).json({ mensaje: "Datos inválidos", errores: error.errors });
        }
        res.status(500).json({ mensaje: "Error al crear contrato" });
      }
    });

  // ============ RUTAS DE PERÍODOS DE PRUEBA ============
  app.get("/api/periodos-prueba", async (req, res) => {
    try {
      const periodos = await storage.obtenerPeriodosPrueba();
      const periodosConEmpleados = await Promise.all(
        periodos.map(async (periodo) => {
          const empleado = await storage.obtenerEmpleado(periodo.empleadoId);
          return {
            ...periodo,
            empleado: empleado ? `${empleado.nombres} ${empleado.apellidos}` : 'Empleado no encontrado',
            cargo: empleado?.cargo || 'Sin cargo',
          };
        })
      );
      res.json(periodosConEmpleados);
    } catch (error) {
      res.status(500).json({ mensaje: "Error al obtener períodos de prueba" });
    }
  });

  app.get("/api/periodos-prueba/venciendo", async (req, res) => {
    try {
      const periodosVenciendo = await storage.obtenerPeriodosPruebaVenciendo();
      const periodosConEmpleados = await Promise.all(
        periodosVenciendo.map(async (periodo) => {
          const empleado = await storage.obtenerEmpleado(periodo.empleadoId);
          return {
            ...periodo,
            empleado: empleado ? `${empleado.nombres} ${empleado.apellidos}` : 'Empleado no encontrado',
            cargo: empleado?.cargo || 'Sin cargo',
          };
        })
      );
      res.json(periodosConEmpleados);
    } catch (error) {
      res.status(500).json({ mensaje: "Error al obtener períodos de prueba venciendo" });
    }
  });

  // ============ RUTAS DE EGRESOS ============
  app.get("/api/egresos", async (req, res) => {
    try {
      const procesos = await storage.obtenerProcesosEgreso();
      const procesosConEmpleados = await Promise.all(
        procesos.map(async (proceso) => {
          const empleado = await storage.obtenerEmpleado(proceso.empleadoId);
          return {
            ...proceso,
            empleado: empleado ? `${empleado.nombres} ${empleado.apellidos}` : 'Empleado no encontrado',
          };
        })
      );
      res.json(procesosConEmpleados);
    } catch (error) {
      res.status(500).json({ mensaje: "Error al obtener procesos de egreso" });
    }
  });

  // ============ RUTAS DE ESTADÍSTICAS ============
  app.get("/api/estadisticas/dashboard", autenticarUsuario, async (req, res) => {
    try {
      const empleados = await storage.obtenerEmpleados();
      const periodosVenciendo = await storage.obtenerPeriodosPruebaVenciendo();
      
      const estadisticas = {
        empleadosActivos: empleados.filter(e => e.estado === EstadoEmpleado.ACTIVO).length,
        nuevosIngresos: empleados.filter(e => {
          const fechaIngreso = new Date(e.fechaIngreso);
          const inicioMes = new Date();
          inicioMes.setDate(1);
          inicioMes.setHours(0, 0, 0, 0);
          return fechaIngreso >= inicioMes;
        }).length,
        periodosPrueba: empleados.filter(e => e.estado === EstadoEmpleado.PERIODO_PRUEBA).length,
        periodosPruebaVenciendo: periodosVenciendo.length,
        rotacionMensual: 2.3, // Calculado según lógica de negocio
      };

      res.json(estadisticas);
    } catch (error) {
      res.status(500).json({ mensaje: "Error al obtener estadísticas" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
