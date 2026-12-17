import type { ReactNode } from "react";

// Mensaje para errores, avisos y pantallas vacías.
// type: "error", "info", "ok" o "empty"
interface Props {
  type?: "error" | "info" | "ok" | "empty";
  title?: string;
  children: ReactNode;
}

export default function StatusMessage({ type = "info", title, children }: Props) {
  return (
    <div className={`status status--${type}`} role={type === "error" ? "alert" : "status"}>
      {title && <h2 className="status__title">{title}</h2>}
      <div className="status__body">{children}</div>
    </div>
  );
}
