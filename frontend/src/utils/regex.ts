// Las mismas expresiones regulares que usa el backend (backend/src/utils/regex.ts)

// Algo + @ + algo + punto + algo, sin espacios
export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Mínimo 12 caracteres, con al menos una letra y un número
export const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d).{12,200}$/;
