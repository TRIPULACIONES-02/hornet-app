// Función central: TODAS las peticiones a nuestra API pasan por aquí.
// - Las rutas son relativas (/api/...): web y API comparten dirección.
// - La sesión viaja sola en una cookie httpOnly: aquí NO se guarda ningún token
//   (la guía de Ciberseguridad prohíbe guardarlo en localStorage).

// Error propio con el código HTTP y los errores por campo que envía la API
export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

// Forma de las respuestas de error de nuestra API
interface ErrorBody {
  message?: string;
  errors?: Array<{ field: string; message: string }>;
}

// Lee el cuerpo como JSON. Si no es JSON (o está vacío), devuelve null.
async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

// Convierte la lista de errores en un objeto { campo: mensaje }
function buildFieldErrors(data: ErrorBody | null): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const item of data?.errors ?? []) {
    if (!fieldErrors[item.field]) {
      fieldErrors[item.field] = item.message;
    }
  }
  return fieldErrors;
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH";
  body?: unknown;
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body } = options;

  try {
    const init: RequestInit = { method, credentials: "same-origin", headers: {} };
    if (body !== undefined) {
      init.headers = { "Content-Type": "application/json" };
      init.body = JSON.stringify(body);
    }

    const response = await fetch(path, init);
    const data = await readJson(response);

    if (!response.ok) {
      const errorBody = data as ErrorBody | null;
      const message = errorBody?.message ?? errorBody?.errors?.[0]?.message ?? "Algo ha fallado.";
      throw new ApiError(message, response.status, buildFieldErrors(errorBody));
    }

    return data as T;
  } catch (error) {
    // Los errores de la API se dejan pasar tal cual
    if (error instanceof ApiError) {
      throw error;
    }
    // Cualquier otro fallo (sin internet, servidor apagado...) lo traducimos
    throw new ApiError("No se pudo conectar con el servidor. Comprueba tu conexión.", 0);
  }
}
