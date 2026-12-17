import type { InputHTMLAttributes } from "react";

// Campo de formulario: etiqueta, entrada, ayuda y mensaje de error.
// El resto de propiedades (type, value, onChange...) pasan directamente al <input>.
interface Props extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
}

export default function FormField({ id, label, error, hint, ...inputProps }: Props) {
  let describedBy: string | undefined;
  if (hint) describedBy = `${id}-hint`;
  if (error) describedBy = `${id}-error`;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...inputProps} />
      {hint && !error && (
        <p id={`${id}-hint`} className="field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
