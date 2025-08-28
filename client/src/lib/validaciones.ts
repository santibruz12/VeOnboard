export const validarCedulaVenezolana = (cedula: string): boolean => {
  const patron = /^[VE]-\d{7,8}$/;
  return patron.test(cedula);
};

export const formatearCedula = (valor: string): string => {
  // Remover caracteres no válidos
  let limpio = valor.replace(/[^VE0-9]/g, '');
  
  // Asegurar que comience con V o E
  if (limpio.length > 0 && !['V', 'E'].includes(limpio[0])) {
    limpio = 'V' + limpio;
  }
  
  // Añadir guión después de la letra si no existe
  if (limpio.length > 1 && limpio[1] !== '-') {
    limpio = limpio[0] + '-' + limpio.slice(1);
  }
  
  // Limitar longitud total (V-12345678 = 10 caracteres máximo)
  if (limpio.length > 10) {
    limpio = limpio.slice(0, 10);
  }
  
  return limpio.toUpperCase();
};

export const validarCorreoElectronico = (correo: string): boolean => {
  const patron = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return patron.test(correo);
};

export const validarTelefonoVenezolano = (telefono: string): boolean => {
  // Acepta formatos como: +58 414-123-4567, 0414-123-4567, 04141234567
  const patron = /^(\+58|0)?(4(14|16|24|12)|2(1[2-8]|4[1-9]|5[1-8]))\d{7}$/;
  return patron.test(telefono.replace(/[\s-]/g, ''));
};

export const formatearTelefono = (valor: string): string => {
  // Remover caracteres no numéricos excepto +
  let limpio = valor.replace(/[^\d+]/g, '');
  
  // Formato básico venezolano
  if (limpio.startsWith('58')) {
    limpio = '+58' + limpio.slice(2);
  } else if (limpio.startsWith('0')) {
    // Mantener formato nacional
  } else if (limpio.length > 0 && !limpio.startsWith('+')) {
    limpio = '0' + limpio;
  }
  
  return limpio;
};
