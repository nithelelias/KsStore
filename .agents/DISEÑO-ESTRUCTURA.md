# KStore - Documento de Diseño

> Sistema de inventario artesanal MVP  
> Google Apps Script + Google Sheets + Google Drive  
> Moneda: PEN (Soles Peruanos)

---

## 1. Estructura de Google Sheets

El archivo de Google Sheets funcionará como base de datos del sistema. Debe contener **3 hojas (sheets)**:

### 1.1 Hoja: `Productos`

Registro maestro de cada pieza artesanal.

| Columna | Nombre | Tipo | Ejemplo | Descripción |
|---------|--------|------|---------|-------------|
| A | `ID` | Texto | `ITEM001` | Identificador único, auto-generado |
| B | `Nombre` | Texto | `Jarrón de cerámica` | Nombre del producto |
| C | `Descripcion` | Texto | `Jarrón hecho a mano...` | Descripción detallada |
| D | `Precio` | Número | `120.00` | Precio en soles (PEN) |
| E | `Estado` | Texto | `Disponible` | `Disponible`, `Apartado`, `Vendido`, `No disponible` |
| F | `FechaRegistro` | Fecha | `15/06/2026` | Fecha de creación |
| G | `FechaActualizacion` | Fecha | `17/06/2026` | Última modificación |
| H | `Publico` | Texto | `TRUE` | `TRUE` = visible en catálogo público, `FALSE` = oculto |
| I | `CarpetaID` | Texto | `1aBcDeFgHiJkLmNoPqRsTuVwXyZ` | ID de la carpeta en Google Drive |
| J | `FotoPortada` | Texto | `foto_1.jpg` | Nombre del archivo de portada |

**Reglas:**
- La fila 1 es encabezado (congelada).
- `ID` se auto-genera con el formato `ITEM` + número de 3 dígitos (001, 002...).
- `Estado` usa validación de datos: lista desplegable con los 4 valores permitidos.
- `Publico` usa validación de datos: `TRUE`, `FALSE`.
- `FechaRegistro` se asigna automáticamente al crear.
- `FechaActualizacion` se actualiza automáticamente al modificar.

### 1.2 Hoja: `Solicitudes`

Registro de personas interesadas en un producto (para control de pujas/orden de llegada).

| Columna | Nombre | Tipo | Ejemplo | Descripción |
|---------|--------|------|---------|-------------|
| A | `ID` | Número | `1` | Auto-incremental |
| B | `ProductoID` | Texto | `ITEM001` | Referencia al producto |
| C | `NombreContacto` | Texto | `Carlos López` | Nombre del interesado |
| D | `Telefono` | Texto | `+51 999 888 777` | Teléfono de contacto |
| E | `Mensaje` | Texto | `Me interesa, ¿sigue disponible?` | Mensaje opcional |
| F | `Fecha` | Fecha/Hora | `17/06/2026 14:30` | Fecha y hora de la solicitud |
| G | `Estado` | Texto | `Nueva` | `Nueva`, `Contactado`, `Cerrada` |

**Reglas:**
- La fila 1 es encabezado (congelada).
- `ID` se auto-incrementa con el número de fila - 1.
- `Estado` con validación de datos: `Nueva`, `Contactado`, `Cerrada`.
- Las solicitudes aparecen de más reciente a más antigua.

### 1.3 Hoja: `Config`

Configuración general del sistema (clave-valor).

| Columna | Nombre | Tipo | Ejemplo | Descripción |
|---------|--------|------|---------|-------------|
| A | `Clave` | Texto | `miclave` | Nombre del parámetro |
| B | `Valor` | Texto | `123456` | Valor del parámetro |

 
---

## 2. Estructura de Carpetas en Google Drive

### 2.1 Árbol de directorios

```
📁 Inventario/                          ← Carpeta raíz del proyecto
│
├── 📁 ITEM001/                         ← Carpeta por producto
│   ├── 🖼️ foto_1.jpg                   ← Fotos del producto
│   ├── 🖼️ foto_2.jpg
│   └── 🖼️ foto_3.jpg
│
├── 📁 ITEM002/
│   ├── 🖼️ foto_1.jpg
│   └── 🖼️ foto_2.jpg
│
├── 📁 ITEM003/
│   └── 🖼️ foto_1.jpg
│
└── 📁 ...                             ← Más productos según crezca el inventario
```

### 2.2 Convenciones de nomenclatura

| Elemento | Formato | Ejemplo |
|----------|---------|---------|
| Carpeta raíz | `Inventario` | Fijo, creado manualmente al inicio |
| Carpeta de producto | `ITEM` + 3 dígitos | `ITEM001`, `ITEM042`, `ITEM153` |
| Archivo foto | `foto_` + número + extensión | `foto_1.jpg`, `foto_2.png` |

### 2.3 Reglas de gestión

- **Creación:** Al registrar un nuevo producto, se crea automáticamente su carpeta `ITEM###` dentro de `Inventario/`.
- **Eliminación:** Al eliminar un producto, se elimina toda su carpeta con su contenido (en Drive Paper). Alternativamente, se puede mover a una carpeta `📁 _Eliminados` para no perder archivos.
- **Fotos adicionales:** Se suben directamente a la carpeta del producto. El sistema renombra automáticamente siguiendo la convención `foto_1`, `foto_2`, etc.
- **Foto de portada:** La primera foto subida (`foto_1`) se considera la portada y se muestra en las vistas de catálogo.
- **Formatos permitidos:** `.jpg`, `.jpeg`, `.png`, `.webp` (fotos). A futuro: `.mp4` (video), `.pdf`.
 