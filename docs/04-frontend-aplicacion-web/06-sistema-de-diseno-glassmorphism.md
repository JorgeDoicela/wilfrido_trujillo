# Sistema de Diseño Glassmorphism, Design Tokens y Tipografía Local

## 1. Arquitectura de Estilos y Fuente Única de Verdad

El cliente web de `wilfrido_trujillo` centraliza todos los tokens visuales en [tokens.css](../../frontend/src/styles/tokens.css) mediante `@theme` de Tailwind CSS v4 y variables `:root`, importado desde [index.css](../../frontend/src/index.css). Este esquema garantiza que cualquier ajuste de color de marca, superficie, tinta, tipografía o altura de navegación se propague de forma uniforme a la portada pública, el monograma **WT** y las clases compartidas sin editar componentes individuales.

```mermaid
flowchart TD
    Tokens["tokens.css (@theme + :root)"] --> IndexCSS["index.css (@font-face Google Sans + clases .landing-* y .glass-*)"]
    Tokens --> TailwindUtils["Utilidades Tailwind v4 (bg-brand, bg-surface-noir, text-ink-primary)"]
    Tokens --> BrandSVG["BrandLogo.tsx (var(--color-brand), var(--color-ink-primary))"]
    IndexCSS --> Landing["Portada Noir + Sticky Glassmorphism (LandingPage.tsx)"]
    IndexCSS --> Portal["Portal Operativo (#/app)"]
```

> [!IMPORTANT]
> Queda prohibido sobrescribir tokens reservados de Tailwind CSS v4 como `--color-black` dentro de `:root`, ya que altera el comportamiento de `bg-black` en toda la aplicación. Para tonos carbón se utiliza `--color-charcoal`.

---

## 2. Design Tokens Globales (`frontend/src/styles/tokens.css`)

### 2.1 Tokens Semánticos de Portada y Marca (`@theme`)

| Token CSS | Utilidad Tailwind v4 | Valor Actual | Uso Canónico |
| :--- | :--- | :--- | :--- |
| `--font-sans` | `font-sans` | `'Google Sans', Arial, Helvetica, sans-serif` | Tipografía única del frontend. |
| `--color-brand` | `bg-brand`, `text-brand` | `#1c56d6` | Botones CTA, indicador activo del navbar, eyebrow y eje central del monograma **WT**. |
| `--color-brand-hover` | `hover:bg-brand-hover` | `#2563eb` | Estado hover de acciones primarias. |
| `--color-surface-noir` | `bg-surface-noir` | `#000000` | Fondo base negro puro de la portada y del carrusel de espacios. |
| `--color-surface-elevated` | `bg-surface-elevated` | `#0c0d12` | Respaldo de tarjetas visuales del carrusel. |
| `--color-ink-primary` | `text-ink-primary` | `#f6f4f4` | Titulares principales, trazos blancos del monograma **WT** y texto principal. |
| `--color-ink-muted` | `text-ink-muted` | `#999999` | Párrafos descriptivos y metadatos secundarios. |

### 2.2 Tokens Estructurales y Glassmorphism (`:root`)

| Token CSS | Valor Actual | Uso Canónico |
| :--- | :--- | :--- |
| `--nav-height` | `82px` | Altura fija de la barra de navegación superior (`LandingHeader.tsx`). |
| `--brand-glow` | `rgba(28, 86, 214, 0.45)` | Sombra difusa en estado hover de botones CTA. |
| `--brand-focus-ring` | `rgba(28, 86, 214, 0.85)` | Borde de enfoque en campos `.landing-glass-field`. |
| `--landing-nav-bg` | `rgba(0, 0, 0, 0.82)` | Superficie translúcida del navbar con `backdrop-filter: blur(22px)`. |
| `--landing-panel-bg` | Gradiente oscuro translúcido | Panel glassmorphism flotante sobre escenas oscuras (`blur(28px)`). |
| `--landing-panel-light-bg` | Gradiente translúcido calibrado | Panel glassmorphism flotante sobre escenas luminosas (`blur(26px)`). |
| `--landing-panel-radius` | `22px` | Radio de borde de los paneles flotantes centrales. |
| `--color-blue` / `--bg-canvas` | `#1C2451` | Lienzo base del portal operativo interno (`#/app`). |
| `--color-charcoal` | `#33383D` | Tono carbón auxiliar para superficies oscuras internas. |

---

## 3. Tipografía Única Local: Google Sans (`OFL-1.1`)

El frontend utiliza exclusivamente **Google Sans** (fuente variable `400–700`, normal e italic), descargada y versionada dentro del repositorio bajo licencia **SIL Open Font License 1.1 (`OFL-1.1`)**, sin llamadas a CDNs externos (`fonts.googleapis.com` ni `fonts.gstatic.com`).

### Archivos versionados en el repositorio
Ubicación: `frontend/public/fonts/google-sans/`

| Archivo | Cobertura | Uso |
| :--- | :--- | :--- |
| `google-sans-latin-wght-normal.woff2` | Rango `latin` (normal `400–700`) | Precargado mediante `<link rel="preload">` en [index.html](../../frontend/index.html). |
| `google-sans-latin-ext-wght-normal.woff2` | Rango `latin-ext` (normal `400–700`) | Declarado vía `@font-face` en [index.css](../../frontend/src/index.css). |
| `google-sans-latin-wght-italic.woff2` | Rango `latin` (italic `400–700`) | Declarado vía `@font-face` en [index.css](../../frontend/src/index.css). |
| `google-sans-latin-ext-wght-italic.woff2` | Rango `latin-ext` (italic `400–700`) | Declarado vía `@font-face` en [index.css](../../frontend/src/index.css). |
| `OFL.txt` | Licencia legal completa | Texto íntegro de la SIL OFL 1.1 exigido para redistribución. |

### Escala Tipográfica Editorial de la Portada

| Elemento | Clase CSS | Tamaño Desktop | Tamaño `<= 1024.98px` | Peso | Tracking | Color (Token) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Eyebrow (`Wilfrido Trujillo`) | `.landing-hero-eyebrow` | `22px` | `20px` | `500` | `-0.04em` | `var(--color-brand)` |
| Título Hero | `.landing-hero-title` | `clamp(38px, 4.4vw, 64px)` | `clamp(30px, 8.8vw, 40px)` | `400` | `-0.04em` | `var(--color-ink-primary)` |
| Cuerpo de sección | `.landing-section-body` | `16px` | `16px` | `400` | `normal` | `var(--color-ink-muted)` |

---

## 4. Arquitectura Visual de la Portada (`frontend/src/modules/landing/`)

La ruta raíz (`#/`) se organiza alrededor de la figura personal de **Wilfrido Trujillo** y sus espacios operativos (Prácticas, Vinculación, Conferencias y Certificados):

1. **Barra de navegación fija ([LandingHeader.tsx](../../frontend/src/modules/landing/components/LandingHeader.tsx)):**
   - Izquierda: monograma simétrico **WT** ([BrandLogo.tsx](../../frontend/src/shared/components/BrandLogo.tsx)) y nombre `Wilfrido Trujillo`.
   - Centro: accesos `Prácticas`, `Vinculación`, `Certificados` y `Espacios` con indicador inferior `bg-brand` sincronizado al desplazamiento.
   - Derecha: acción `Ingresar` (`landing-cta-blue`).
2. **Escenario sticky transformable por scroll ([LandingScrollShowcase.tsx](../../frontend/src/modules/landing/components/LandingScrollShowcase.tsx)):**
   - Contenedor `h-[430vh]` con escenario interior `sticky top-0 h-screen` (soportado por `overflow-x: clip` en `body`).
   - En `scroll = 0`: muestra únicamente el Hero sobre `--color-surface-noir` y la parte superior redondeada de la escena inicial sin paneles cortados.
   - Conforme desciende el scroll: el Hero se desenfoca, la escena se expande a pantalla completa (`border-radius: 28px -> 0px`) y las tres escenas visuales (`scene-practicas.jpg`, `scene-vinculacion.jpg`, `scene-certificados.jpg` en `frontend/public/images/landing/`) se transforman secuencialmente revelando sus respectivos paneles glassmorphism interactivos (acceso por código de espacio, seguimiento de vinculación y validación de certificados).
3. **Carrusel de espacios en abanico ([LandingSpacesCarousel.tsx](../../frontend/src/modules/landing/components/LandingSpacesCarousel.tsx)):**
   - Presenta los espacios activos (`workspaces`) en tarjetas verticales con profundidad y controles de navegación `<` / `>`.
4. **Pie de página ([LandingFooter.tsx](../../frontend/src/modules/landing/components/LandingFooter.tsx)):**
   - Cierre sobrio sobre `--color-surface-noir`.

---

## 5. Reglas de Redacción y Mantenimiento

1. **Cero colores hardcodeados de marca o superficie:** todo componente nuevo debe consumir tokens de [tokens.css](../../frontend/src/styles/tokens.css) mediante utilidades `@theme` o `var(--*)`.
2. **Cero palabras marketeras, exageradas o efectistas:** toda redacción en UI, portada, documentación y commits debe ser literal, fáctica y descriptiva de la operación real.
3. **Cero emojis y cero tecnicismos internos en UI:** la interfaz se comunica en lenguaje operativo claro sin exponer detalles de infraestructura ni criptografía al usuario final.
4. **Cero fuentes externas:** toda variante tipográfica debe mantenerse dentro de `frontend/public/fonts/google-sans/` respetando la licencia `OFL.txt`.
