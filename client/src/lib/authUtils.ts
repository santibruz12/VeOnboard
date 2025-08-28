export function esErrorNoAutorizado(error: Error): boolean {
  return /^401: .*No autorizado/.test(error.message);
}

export function esErrorSinPermisos(error: Error): boolean {
  return /^403: .*Sin permisos/.test(error.message);
}
