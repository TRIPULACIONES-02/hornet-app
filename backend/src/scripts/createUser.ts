import bcrypt from "bcryptjs";
import { pool } from "../config/database.ts";
import { createUser, type Role } from "../models/users.model.ts";
import { emailPattern, passwordPattern } from "../utils/regex.ts";

// Crea un usuario desde la terminal. Sirve para crear el PRIMER administrador;
// el resto se crean desde la pantalla "Usuarios" de la app.
//   npm run create-user -- correo@dominio.test admin
// La contraseña se pide por teclado y no se ve al escribirla.

// Lee una línea del teclado sin mostrar lo que se escribe
async function askHidden(question: string): Promise<string> {
  try {
    return await new Promise((resolve, reject) => {
      const stdin = process.stdin;
      if (!stdin.isTTY) {
        reject(new Error("Ejecuta este comando en una terminal interactiva (por ejemplo, la de VS Code)."));
        return;
      }
      let text = "";
      stdin.setRawMode(true); // primero se desactiva el eco...
      process.stdout.write(question); // ...y después se muestra la pregunta
      stdin.resume();
      stdin.setEncoding("utf8");

      const onData = (chunk: string) => {
        for (const char of chunk) {
          if (char === "\r" || char === "\n") {
            stdin.setRawMode(false);
            stdin.pause();
            stdin.off("data", onData);
            process.stdout.write("\n");
            resolve(text);
            return;
          }
          if (char === "\u0003") {
            // Ctrl + C
            stdin.setRawMode(false);
            reject(new Error("Cancelado."));
            return;
          }
          if (char === "\u007f" || char === "\b") {
            text = text.slice(0, -1); // tecla de borrar
          } else {
            text += char;
          }
        }
      };
      stdin.on("data", onData);
    });
  } catch (error) {
    throw error;
  }
}

async function main() {
  const [rawEmail, rawRole] = process.argv.slice(2);
  const email = (rawEmail ?? "").trim().toLowerCase();

  if (!emailPattern.test(email) || (rawRole !== "sales" && rawRole !== "admin")) {
    console.error("Uso: npm run create-user -- <email> <sales|admin>");
    process.exitCode = 1;
    return;
  }

  try {
    const password = await askHidden("Contraseña (mínimo 12 caracteres, con letras y números): ");
    const repeated = await askHidden("Repite la contraseña: ");

    if (password !== repeated) throw new Error("Las contraseñas no coinciden.");
    if (!passwordPattern.test(password)) {
      throw new Error("La contraseña debe tener mínimo 12 caracteres, con al menos una letra y un número.");
    }

    const user = await createUser(email, await bcrypt.hash(password, 12), rawRole as Role);
    console.log(`Usuario creado: ${user.email} (${user.role})`);
  } catch (error) {
    const isDuplicate = (error as { code?: string }).code === "23505";
    console.error("No se pudo crear el usuario:", isDuplicate ? "ese email ya existe." : (error as Error).message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

await main();
