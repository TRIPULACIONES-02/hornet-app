## Feature 003: Mapa base de España

### Qué necesita el vendedor
Ver en un mapa de España dónde están las pymes objetivo. La capa de calor llegará con los datos de Data; esta feature deja el mapa listo.

### Qué se hace
- **Frontend:** componente `SpainMap` (Leaflet + teselas de OpenStreetMap con su atribución). Al abrir se ve la península y Baleares; el botón "Ver Canarias" cambia de vista. En móvil ocupa todo el alto disponible. Si no carga ninguna tesela, se muestra "Mapa no disponible".
- **Backend:** la CSP de `helmet` permite imágenes solo de `https://tile.openstreetmap.org`.

### Reglas que aplican
Atribución de OpenStreetMap visible; uso moderado de sus teselas (vale para desarrollo y demo).

### Cómo se comprueba
- [x] Test de cabeceras: la CSP solo abre `tile.openstreetmap.org`.
- [x] En el navegador: se ve España, el botón alterna con Canarias, el zoom funciona.
