/*
  CONFIGURACIÓN PERSONALIZABLE
  Puedes cambiar estos textos sin modificar app.js ni styles.css.
  Para las fotografías, copia imágenes a assets/photos/ y escribe aquí sus rutas.
*/
window.GAME_CONFIG = {
  author: "Karlen",
  recipient: "Malena",
  nickname: "bebé",
  specialPhrase: "eres taan linda",

  firstMeetingDate: "31 de julio de 2023",
  anniversaryDate: "Fecha por confirmar", // Cámbiala cuando lo hables con Malena.
  firstVisitLength: "15 días",
  distanceSince: "enero de 2026",

  karlenLocation: "Cartagena, municipio Rodas, Cienfuegos",
  malenaLocation: "Alonso Rojas, municipio Consolación del Sur, Pinar del Río",

  visitFrequency: "Cada dos o tres meses",
  usualVisitLength: "Una o dos semanas",
  longHoliday: "En las vacaciones de julio y agosto, a veces uno o dos meses",

  // Música de fondo opcional (mp3/ogg en assets/). Si queda vacía, no aparece el botón.
  // Canción: "Hasta la raíz" (Natalia Lafourcade). Guarda el archivo como assets/musica.mp3.
  // Si el archivo no está, el botón de música simplemente no aparece.
  music: "assets/musica.mp3",

  // Añade una foto en assets/photos/ y escribe su ruta, por ejemplo:
  // together: "assets/photos/nosotros.jpg"
  // Si una ruta queda vacía, el juego muestra su ilustración original.
  photos: {
    together: "",
    firstDays: "",
    canal: "",
    domino: "",
    call: ""
  },

  // Galería del capítulo 3 ("Nunca fue un camino de un solo sentido").
  // Cambia los textos de "caption" y "alt" cuando quieras; quita un bloque para eliminar una foto.
  gallery: [
    { src: "assets/photos/encuentro-1.jpg", caption: "Un día frente al malecón", alt: "Karlen y Malena sonriendo juntos frente al malecón, con casas al fondo" },
    { src: "assets/photos/encuentro-2.jpg", caption: "Un abrazo en el patio", alt: "Malena y Karlen abrazados en un patio con un árbol grande" },
    { src: "assets/photos/encuentro-3.jpg", caption: "Nuestro primer fin de año juntos", alt: "Karlen y Malena abrazados en su primer fin de año juntos, con un espejo dorado detrás" }
  ],

  finalLetter: `Bebé:

A veces pienso en cómo empezó todo. Primero fuimos amigos detrás de una pantalla, durante años. Hablábamos, compartíamos cosas y, casi sin darnos cuenta, aquello empezó a convertirse en algo más.

Entonces llegó el 31 de julio de 2023. Fui a verte y por fin pudimos estar frente a frente. Recuerdo los nervios, la emoción y aquel día entero hablando. Después vinieron esos quince días en Alonso Rojas: recorrer tu pueblo, bañarnos en el canal, jugar dominó por las tardes y conversar de cualquier cosa. No necesitábamos hacer algo extraordinario; bastaba con estar juntos.

Con el tiempo seguimos encontrando la manera de vernos. A veces viajaba yo y otras veces venías tú. Cada encuentro hacía que la espera tuviera sentido.

Desde enero de 2026 las cosas se hicieron más difíciles. Nos faltan los viajes, los abrazos y esos días compartidos. Pero seguimos aquí: con nuestros mensajes, nuestras videollamadas y las ganas de que las cosas mejoren.

No sé cuándo será nuestro próximo viaje ni qué fecha podremos ponerle a ese boleto. Sí sé que quiero seguir construyendo recuerdos contigo y que todavía tenemos muchos lugares, conversaciones y tardes por vivir.

Gracias por seguir caminando conmigo, incluso cuando toca hacerlo desde lejos.

Te quiero, bebé. Y por si hoy no te lo he dicho: eres taan linda.

Con amor,
Karlen`,

  closingLine: "Todavía nos queda mucho camino por recorrer. Y quiero recorrerlo contigo."
};
