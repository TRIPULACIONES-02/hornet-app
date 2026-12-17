import { ApiError, request } from "./apiClient.ts";

export type Role = "sales" | "admin";

export interface User {
  id: number;
  email: string;
  role: Role;
  isActive?: boolean;
}

// POST /api/auth/login -> { user } (la cookie de sesión la guarda el navegador solo)
export async function loginUser(email: string, password: string): Promise<User> {
  try {
    const data = await request<{ user: User }>("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    return data.user;
  } catch (error) {
    console.error("Error en loginUser:", (error as Error).message);
    throw error;
  }
}

// POST /api/auth/logout -> borra la cookie de sesión
export async function logoutUser(): Promise<void> {
  try {
    await request("/api/auth/logout", { method: "POST" });
  } catch (error) {
    console.error("Error en logoutUser:", (error as Error).message);
    throw error;
  }
}

// GET /api/auth/me -> el usuario de la sesión actual, o null si no hay sesión
export async function getCurrentUser(): Promise<User | null> {
  try {
    const data = await request<{ user: User }>("/api/auth/me");
    return data.user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    console.error("Error en getCurrentUser:", (error as Error).message);
    throw error;
  }
}
