# El viaje que todavía nos debemos

Una pequeña aventura interactiva creada por Karlen para Malena. Es una web estática: no necesita servidor, base de datos, cuenta ni instalación de dependencias.

## Abrir el juego

1. Descarga y descomprime el archivo ZIP.
2. Abre la carpeta `el-viaje-que-nos-debemos` en Visual Studio Code.
3. Abre `index.html` en el navegador. También puedes usar la extensión **Live Server** de VS Code y pulsar **Go Live**.
4. Para probarlo desde un teléfono, publica la carpeta en un servicio de alojamiento estático (por ejemplo, GitHub Pages o Netlify) y comparte el enlace.

El juego funciona sin conexión una vez descargado, aunque las fuentes tipográficas personalizadas se cargan desde Google Fonts cuando hay conexión. Si no hay internet, utilizará fuentes alternativas del sistema.

## Personalizar nombres, fechas y textos

Abre `config.js`. Allí puedes modificar:

- `author`, `recipient`, `nickname` y `specialPhrase`.
- `firstMeetingDate`: por ahora está establecido en el 31 de julio de 2023, el primer encuentro presencial.
- `anniversaryDate`: queda como `Fecha por confirmar` hasta que Karlen y Malena aclaren si su aniversario es el 31 de julio o el 1 de agosto. No afecta el funcionamiento del juego.
- `finalLetter`: el texto completo de la carta final.
- `closingLine`: la frase que cierra el recorrido.

No necesitas tocar `app.js` para hacer esos cambios.

## Añadir fotografías reales

1. Copia tus fotografías a la carpeta `assets/photos/`.
2. En `config.js`, coloca la ruta relativa de cada imagen en `photos`. Ejemplo:

```js
photos: {
  together: "assets/photos/nosotros.jpg",
  firstDays: "assets/photos/pueblo.jpg",
  canal: "assets/photos/canal.jpg",
  domino: "assets/photos/domino.jpg",
  call: ""
}
```

Puedes usar JPG, PNG o WebP. Deja `""` en las que no quieras utilizar. Si no añades fotografías, el juego conserva sus ilustraciones.

## Estructura

```text
el-viaje-que-nos-debemos/
├── index.html       # Página principal
├── styles.css       # Diseño adaptable a móvil y escritorio
├── config.js        # Datos y textos personalizables
├── app.js           # Capítulos e interacciones
├── README.md        # Estas instrucciones
└── assets/
    └── photos/      # Añade aquí vuestras fotografías
```

## Qué incluye

- Portada con la ruta simbólica entre Cartagena y Alonso Rojas.
- Cinco capítulos interactivos y una barra de progreso.
- Un recorrido ilustrado persistente: un pequeño autobús avanza por cinco paradas, desde Cartagena hasta el próximo abrazo, al pasar de capítulo.
- Fichas de dominó con puntos tradicionales (no cifras), que se voltean para revelar mensajes.
- Recuerdos que se descubren al tocar tarjetas.
- Una prueba sencilla para conseguir un boleto simbólico.
- Diseño responsive para teléfono y ordenador.
- Carta final personalizable e imprimible.
- No hay temporizadores, penalizaciones ni respuestas que bloqueen el juego.

## Nota sobre los datos

El mapa visual es simbólico, no cartográfico ni está a escala. El proyecto usa los lugares y recuerdos que Karlen contó: Cartagena (municipio Rodas, Cienfuegos), Alonso Rojas (municipio Consolación del Sur, Pinar del Río), el canal donde se bañaban, las partidas de dominó y las conversaciones. La fecha del primer encuentro presencial está fijada en el 31 de julio de 2023; el aniversario oficial queda pendiente de confirmar.
