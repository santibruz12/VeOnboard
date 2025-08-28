import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Users } from 'lucide-react';

export default function Login() {
  const { iniciarSesion, autenticando } = useAuth();
  const { toast } = useToast();
  const [credenciales, setCredenciales] = useState({
    correoElectronico: '',
    contrasena: ''
  });

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!credenciales.correoElectronico || !credenciales.contrasena) {
      toast({
        title: "Error de validación",
        description: "Todos los campos son obligatorios",
        variant: "destructive",
      });
      return;
    }

    const exito = await iniciarSesion(credenciales.correoElectronico, credenciales.contrasena);
    
    if (!exito) {
      toast({
        title: "Error de autenticación",
        description: "Credenciales inválidas. Verifique su correo y contraseña.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center space-y-4">
          <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center mx-auto">
            <Users className="w-8 h-8 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">OnBoard HHRR</h1>
            <p className="text-muted-foreground mt-2">Sistema de Gestión de Recursos Humanos</p>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={manejarSubmit} className="space-y-6" data-testid="form-login">
            <div className="space-y-2">
              <Label htmlFor="correo">Correo Electrónico</Label>
              <Input
                id="correo"
                type="email"
                placeholder="usuario@empresa.com"
                value={credenciales.correoElectronico}
                onChange={(e) => setCredenciales(prev => ({ 
                  ...prev, 
                  correoElectronico: e.target.value 
                }))}
                required
                data-testid="input-correo"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="contrasena">Contraseña</Label>
              <Input
                id="contrasena"
                type="password"
                placeholder="••••••••"
                value={credenciales.contrasena}
                onChange={(e) => setCredenciales(prev => ({ 
                  ...prev, 
                  contrasena: e.target.value 
                }))}
                required
                data-testid="input-contrasena"
              />
            </div>
            
            <Button 
              type="submit" 
              className="w-full" 
              disabled={autenticando}
              data-testid="button-iniciar-sesion"
            >
              {autenticando ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </Button>
          </form>

          {/* Credenciales de prueba */}
          <div className="mt-6 p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground mb-2">Credenciales de prueba:</p>
            <p className="text-xs text-muted-foreground">
              <strong>Usuario:</strong> admin@onboard-hhrr.com<br />
              <strong>Contraseña:</strong> admin123
            </p>
          </div>
          
          <div className="mt-6 text-center">
            <p className="text-xs text-muted-foreground">© 2024 OnBoard HHRR. Todos los derechos reservados.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
