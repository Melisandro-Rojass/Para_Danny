# 15 Días Para Danny ♡

Una experiencia web interactiva, delicada y romántica diseñada especialmente para Danny del 1 al 15 de diciembre.

## 🌸 Identidad Visual y Concepto
- **Paleta de Colores:** Rosa pastel (`#f9c5d1`), rosa empolvado (`#d4829a`), lavanda suave (`#eae3f7`), crema cálido (`#faf5ef`) y toques dorados discretos (`#dfb25a`).
- **Atmósfera:** Cariñosa, cálida, sin temática navideña ni elementos comerciales.
- **Efectos:** Canvas interactivo con partículas flotantes (corazones vectoriales, estrellas sutiles y polvo de luz), halos difuminados y transiciones suaves respetando `prefers-reduced-motion`.

## 📁 Arquitectura Profesional del Proyecto

```text
calendario-danny/
│
├── index.html            # Pantalla de bienvenida
├── calendario.html       # Cuadrícula general de los 15 días (Días 1, 2 y 3 activos)
├── dia-01.html           # Experiencia del Día 1: Poema "Un comienzo para ti ♡"
├── dia-02.html           # Experiencia del Día 2: Canción "Una melodía para ti ♡"
├── dia-03.html           # Experiencia del Día 3: Rosa 3D "Una flor para ti ♡"
│
├── css/
│   ├── styles.css        # Hoja de estilos centralizada y modular
│   └── dia-03.css        # Estilos específicos para el escenario 3D de la rosa
│
├── js/
│   ├── script.js         # Motor de partículas ambientales y utilidades base
│   ├── calendario.js     # Lógica de la cuadrícula y avisos de días futuros
│   ├── dia-01.js         # Lógica de animación y accesibilidad del Día 1
│   ├── dia-02.js         # Reproductor multimedia personalizado (MP4/MP3)
│   └── dia-03.js         # Física de interacción y perspectiva para la rosa 2D
│
├── assets/
│   ├── images/           # Portada del reproductor (portada-dia-02.jpg)
│   ├── music/            # Canción (cancion-dia-02.mp4 o cancion-dia-02.mp3)
│   ├── icons/            # Íconos vectoriales
│   └── decorations/      # Elementos decorativos adicionales
│
└── README.md             # Documentación del proyecto
```

## 💖 Flujo de la Experiencia
1. **Bienvenida (`index.html`):** Tarjeta central elegante con el encabezado "Para Danny ♡", título "15 días para ti", ilustración flotante, mensaje emocional y botón para comenzar.
2. **Calendario (`calendario.html`):** Cuadrícula de 15 días con los Días 1, 2 y 3 desbloqueados. Los días 4 al 15 están protegidos con un mensaje delicado de espera.
3. **Día 1 (`dia-01.html`):** Poema *"Un pequeño comienzo"* con estrofas animadas y dedicatoria final especial a la belleza de Danny.
4. **Día 2 (`dia-02.html`):** Canción *Sparkle — RADWIMPS* con portada del Hilo Rojo del Destino y reproductor de video real integrado.
5. **Día 3 (`dia-03.html`):** Rosa roja ilustrada en 2D con volumen, sombras y profundidad multicapa:
   - Visible y formada desde el primer instante en que se abre la página.
   - Centro en espiral orgánica, pétalos intermedios y pétalos exteriores amplios con sutiles gotas de rocío.
   - Rotación interactiva con perspectiva suave mediante arrastre táctil / mouse e inercia sedosa.
   - Frase romántica dedicada a Danny mostrada bajo la flor.

## 🚀 Cómo Ejecutar el Proyecto
- **Apertura directa:** Haz doble clic en `index.html` en tu navegador favorito.
- **Servidor local:** Utiliza Live Server en VS Code o ejecuta `python -m http.server 8000` en la terminal.
