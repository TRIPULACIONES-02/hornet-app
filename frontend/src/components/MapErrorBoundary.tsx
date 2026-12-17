import { Component, type ReactNode } from "react";

// Si el mapa falla al pintarse, muestra "fallback" en lugar de romper toda la pantalla.
// React solo permite capturar estos errores con un componente de clase.
interface Props {
  fallback: ReactNode;
  children: ReactNode;
}

export default class MapErrorBoundary extends Component<Props, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
