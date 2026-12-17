// Error con código HTTP: lo lanzamos nosotros a propósito y su mensaje SÍ lo ve el usuario.
// El manejador de errores (errorHandler) lo convierte en la respuesta correspondiente.
export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}
