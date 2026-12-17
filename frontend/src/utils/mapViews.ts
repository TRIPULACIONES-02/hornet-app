import type { LatLngBoundsExpression } from "leaflet";

// Encuadres del mapa: [esquina sur-oeste, esquina nor-este] en [latitud, longitud].
// Canarias queda lejos de la península: por eso hay dos vistas y un botón para cambiar.
export const peninsulaBounds: LatLngBoundsExpression = [
  [35.8, -9.6],
  [43.9, 4.5],
];

export const canariasBounds: LatLngBoundsExpression = [
  [27.5, -18.3],
  [29.5, -13.3],
];

// Teselas (imágenes) del mapa: OpenStreetMap. Su uso exige mostrar la atribución.
export const tileUrl = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const tileAttribution =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
