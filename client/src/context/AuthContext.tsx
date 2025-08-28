import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Usuario } from '@shared/schema';

interface AuthContextType {
  usuario: Usuario | null;
  autenticando: boolean;
  iniciarSesion: (correoElectronico: string, contrasena: string) => Promise<boolean>;
  cerrarSesion: () => void;
  estaAutenticado: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [autenticando, setAutenticando] = useState(true);

  useEffect(() => {
    // Verificar si hay sesión guardada al cargar
    const tokenGuardado = localStorage.getItem('onboard-token');
    if (tokenGuardado) {
      // En producción aquí validaríamos el token con el backend
      verificarSesion();
    } else {
      setAutenticando(false);
    }
  }, []);

  const verificarSesion = async () => {
    try {
      const usuarioId = localStorage.getItem('onboard-usuario-id');
      if (!usuarioId) {
        setAutenticando(false);
        return;
      }

      const response = await fetch('/api/auth/perfil', {
        headers: {
          'x-usuario-id': usuarioId,
        },
      });

      if (response.ok) {
        const datosUsuario = await response.json();
        setUsuario(datosUsuario);
      } else {
        localStorage.removeItem('onboard-token');
        localStorage.removeItem('onboard-usuario-id');
      }
    } catch (error) {
      console.error('Error al verificar sesión:', error);
      localStorage.removeItem('onboard-token');
      localStorage.removeItem('onboard-usuario-id');
    } finally {
      setAutenticando(false);
    }
  };

  const iniciarSesion = async (correoElectronico: string, contrasena: string): Promise<boolean> => {
    try {
      setAutenticando(true);
      const response = await fetch('/api/auth/iniciar-sesion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ correoElectronico, contrasena }),
      });

      if (response.ok) {
        const { usuario: datosUsuario, token } = await response.json();
        setUsuario(datosUsuario);
        localStorage.setItem('onboard-token', token);
        localStorage.setItem('onboard-usuario-id', datosUsuario.id);
        return true;
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Error de autenticación:', errorData);
        return false;
      }
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      return false;
    } finally {
      setAutenticando(false);
    }
  };

  const cerrarSesion = () => {
    setUsuario(null);
    localStorage.removeItem('onboard-token');
    localStorage.removeItem('onboard-usuario-id');
  };

  const valor: AuthContextType = {
    usuario,
    autenticando,
    iniciarSesion,
    cerrarSesion,
    estaAutenticado: !!usuario,
  };

  return (
    <AuthContext.Provider value={valor}>
      {children}
    </AuthContext.Provider>
  );
};
