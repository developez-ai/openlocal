// Sector presets: brand, services, team, catalog and opening hours for the
// demo. Switching sector in the demo reseeds the whole business so visitors
// can see OpenLocal wearing different clothes. All data is fictional.

const splitDay = [['09:00', '14:00'], ['16:00', '20:00']];
const standardHours = { 0: null, 1: splitDay, 2: splitDay, 3: splitDay, 4: splitDay, 5: splitDay, 6: [['09:00', '14:00']] };

export const SECTORS = {
  peluqueria: {
    label: 'Peluquería y barbería', emoji: '✂️', color: '#0f766e',
    business: { name: 'Estudio Brisa', slogan: 'Peluquería y estética en tu barrio — reserva en 30 segundos', phone: '600 123 456', address: 'Calle Mayor 12, La Carlota' },
    openingHours: standardHours,
    services: [
      ['Corte de pelo', 30, 14, 'Lavado, corte y peinado'],
      ['Corte + barba', 45, 20, 'Corte completo y arreglo de barba'],
      ['Tinte completo', 90, 45, 'Coloración sin amoniaco'],
      ['Mechas / balayage', 120, 65, 'Incluye matiz y tratamiento'],
      ['Manicura semipermanente', 45, 22, 'Limado, cutícula y esmaltado'],
      ['Tratamiento capilar', 60, 35, 'Reconstrucción e hidratación'],
    ],
    team: [['Lucía Romero', 'Estilista'], ['Marco Vidal', 'Barbero'], ['Sara Campos', 'Colorista y estética']],
    catalog: [
      ['Champú sin sulfatos 250 ml', 'Cuidado en casa', 12, 'Para uso diario'],
      ['Mascarilla reparadora', 'Cuidado en casa', 16, 'Keratina vegetal'],
      ['Aceite de barba', 'Barbería', 11, '30 ml, aroma cedro'],
      ['Pack corte + producto', 'Packs', 24, 'Corte y champú a elegir'],
      ['Tarjeta regalo 30 €', 'Packs', 30, 'Canjeable en cualquier servicio'],
    ],
    reviewTexts: [
      'Me atendieron puntual y el corte quedó perfecto. Repetiré seguro.',
      'Reservé por la web un domingo y el lunes ya estaba en la silla. Muy cómodo.',
      'El balayage me duró meses. Sara es una artista.',
      'Precio justo y trato cercano, como los de antes.',
    ],
  },
  estetica: {
    label: 'Estética y belleza', emoji: '🌿', color: '#be185d',
    business: { name: 'Clínica Aura Estética', slogan: 'Belleza y cuidado de la piel, sin esperas', phone: '600 234 567', address: 'Av. de la Constitución 8, La Carlota' },
    openingHours: standardHours,
    services: [
      ['Limpieza facial profunda', 60, 35, 'Extracción, mascarilla e hidratación'],
      ['Depilación láser (zona pequeña)', 20, 25, 'Axilas, labio o mentón'],
      ['Depilación láser (piernas)', 45, 59, 'Piernas completas'],
      ['Masaje relajante', 60, 40, 'Espalda, cuello y hombros'],
      ['Tratamiento antiedad', 75, 65, 'Radiofrecuencia facial'],
      ['Diseño de cejas', 30, 18, 'Estudio de mirada y depilación'],
    ],
    team: [['Nerea Solís', 'Esteticista'], ['Paula Herrero', 'Especialista láser'], ['Irene Costa', 'Masajista']],
    catalog: [
      ['Sérum vitamina C', 'Cosmética', 29, '30 ml'],
      ['Crema hidratante 50 ml', 'Cosmética', 24, 'Pieles sensibles'],
      ['Bono 5 sesiones láser', 'Bonos', 99, 'Zona pequeña'],
      ['Bono masajes x3', 'Bonos', 99, 'Ahorra 21 €'],
      ['Tarjeta regalo 50 €', 'Bonos', 50, 'Para quien tú quieras'],
    ],
    reviewTexts: [
      'La limpieza facial me dejó la piel como nueva.',
      'Con el láser noté resultados desde la segunda sesión.',
      'Ambiente tranquilo y cero prisas. Se agradece.',
      'Reservar online es facilísimo, sin llamar.',
    ],
  },
  clinica: {
    label: 'Clínica / salud', emoji: '🩺', color: '#0369a1',
    business: { name: 'Clínica Dental Sonría', slogan: 'Tu sonrisa, con cita online y sin esperas', phone: '600 345 678', address: 'Plaza del Ayuntamiento 3, La Carlota' },
    openingHours: standardHours,
    services: [
      ['Primera visita + revisión', 30, 0, 'Diagnóstico y presupuesto sin compromiso'],
      ['Limpieza dental', 45, 40, 'Ultrasonidos y pulido'],
      ['Empaste', 45, 55, 'Composite estético'],
      ['Blanqueamiento', 60, 180, 'Sesión en clínica'],
      ['Revisión ortodoncia', 30, 30, 'Ajuste y control'],
      ['Extracción simple', 30, 60, 'Con anestesia local'],
    ],
    team: [['Dra. Marta Hidalgo', 'Odontóloga'], ['Dr. Pablo Roldán', 'Ortodoncista'], ['Lucía Prats', 'Higienista']],
    catalog: [
      ['Kit higiene interdental', 'Cuidado', 9, 'Cepillos y seda'],
      ['Pasta blanqueadora', 'Cuidado', 8, 'Uso diario'],
      ['Férula de descarga', 'Tratamientos', 150, 'A medida, laboratorio propio'],
      ['Plan familiar anual', 'Planes', 99, 'Revisiones y limpiezas incluidas'],
    ],
    reviewTexts: [
      'Me quitaron el miedo al dentista. Trato impecable.',
      'Cita para el día siguiente reservando desde el móvil.',
      'Presupuesto claro desde el primer día, sin sorpresas.',
      'La limpieza, rápida y sin dolor.',
    ],
  },
  fisio: {
    label: 'Fisioterapia', emoji: '💪', color: '#7c3aed',
    business: { name: 'Fisio Activa', slogan: 'Recupera tu ritmo: fisioterapia y readaptación', phone: '600 456 789', address: 'Calle del Deporte 5, La Carlota' },
    openingHours: standardHours,
    services: [
      ['Sesión de fisioterapia', 50, 35, 'Valoración y tratamiento manual'],
      ['Punción seca', 30, 30, 'Puntos gatillo miofasciales'],
      ['Readaptación deportiva', 60, 40, 'Vuelta al deporte guiada'],
      ['Drenaje linfático', 60, 45, 'Postoperatorio y retención'],
      ['Clase de pilates terapéutico', 50, 15, 'Grupos reducidos'],
    ],
    team: [['Álvaro Méndez', 'Fisioterapeuta'], ['Carmen Ruiz', 'Fisioterapeuta deportiva'], ['Hugo Serra', 'Readaptador']],
    catalog: [
      ['Bono 5 sesiones', 'Bonos', 150, 'Ahorra 25 €'],
      ['Bono 10 sesiones', 'Bonos', 280, 'Ahorra 70 €'],
      ['Rodillo de foam', 'Material', 18, 'Densidad media'],
      ['Banda elástica set x3', 'Material', 14, 'Tres resistencias'],
    ],
    reviewTexts: [
      'En tres sesiones volví a correr sin dolor.',
      'Explican cada ejercicio y te mandan la rutina por WhatsApp.',
      'Puntuales y muy profesionales.',
      'El bono sale muy a cuenta.',
    ],
  },
  taller: {
    label: 'Taller / automoción', emoji: '🔧', color: '#b45309',
    business: { name: 'Talleres Hermanos Gil', slogan: 'Tu coche listo cuando lo necesitas, con cita online', phone: '600 567 890', address: 'Pol. Industrial, Nave 14, La Carlota' },
    openingHours: { 0: null, 1: [['08:30', '14:00'], ['16:00', '19:30']], 2: [['08:30', '14:00'], ['16:00', '19:30']], 3: [['08:30', '14:00'], ['16:00', '19:30']], 4: [['08:30', '14:00'], ['16:00', '19:30']], 5: [['08:30', '14:00'], ['16:00', '19:30']], 6: [['09:00', '13:00']] },
    services: [
      ['Revisión y aceite', 60, 79, 'Aceite, filtro y 20 puntos de control'],
      ['Pre-ITV', 45, 35, 'Luces, frenos, gases y holguras'],
      ['Cambio de neumáticos (2)', 40, 30, 'Montaje y equilibrado, neumáticos aparte'],
      ['Frenos delanteros', 90, 120, 'Pastillas y mano de obra'],
      ['Diagnóstico electrónico', 30, 40, 'Lectura de averías y presupuesto'],
      ['Aire acondicionado', 45, 55, 'Carga y desinfección'],
    ],
    team: [['Rafael Gil', 'Mecánico jefe'], ['Tomás Gil', 'Electromecánica'], ['Elena Ortiz', 'Recepción y neumáticos']],
    catalog: [
      ['Neumático 205/55 R16', 'Neumáticos', 69, 'Montaje incluido'],
      ['Batería 70 Ah', 'Recambios', 95, 'Garantía 3 años'],
      ['Escobillas limpiaparabrisas', 'Recambios', 22, 'Juego delantero'],
      ['Pack revisión + pre-ITV', 'Packs', 99, 'Ahorra 15 €'],
    ],
    reviewTexts: [
      'Me avisaron por WhatsApp en cuanto estuvo el coche. Perfecto.',
      'Precio cerrado antes de empezar, sin sorpresas.',
      'Cita para el mismo día. Muy resolutivos.',
      'De confianza de toda la vida, y ahora con reserva online.',
    ],
  },
  gimnasio: {
    label: 'Gimnasio', emoji: '🏋️', color: '#15803d',
    business: { name: 'Gym Fuerza Local', slogan: 'Entrena cerca de casa, reserva tu clase en un toque', phone: '600 678 901', address: 'Calle Ancha 21, La Carlota' },
    openingHours: { 0: [['10:00', '14:00']], 1: [['07:00', '22:00']], 2: [['07:00', '22:00']], 3: [['07:00', '22:00']], 4: [['07:00', '22:00']], 5: [['07:00', '22:00']], 6: [['09:00', '20:00']] },
    services: [
      ['Clase de spinning', 45, 0, 'Incluida en la cuota'],
      ['Entrenamiento personal', 60, 30, 'Sesión individual'],
      ['Clase de yoga', 60, 0, 'Incluida en la cuota'],
      ['Valoración inicial', 30, 0, 'Medidas y plan de arranque'],
      ['Clase de boxeo', 60, 8, 'Guantes incluidos'],
    ],
    team: [['Iván Torres', 'Entrenador personal'], ['Marta León', 'Yoga y movilidad'], ['Dani Cruz', 'Spinning y boxeo']],
    catalog: [
      ['Cuota mensual', 'Cuotas', 35, 'Sin permanencia'],
      ['Cuota trimestral', 'Cuotas', 90, 'Ahorra 15 €'],
      ['Proteína whey 1 kg', 'Nutrición', 29, 'Chocolate o vainilla'],
      ['Camiseta del gym', 'Tienda', 15, 'Tallas S a XL'],
    ],
    reviewTexts: [
      'Reservar la clase de spinning desde el móvil es un lujo.',
      'Ambiente familiar, nada de postureo.',
      'Iván me hizo un plan que por fin sigo.',
      'Limpio y con máquinas siempre libres a primera hora.',
    ],
  },
  bar: {
    label: 'Bar / restaurante', emoji: '🍽️', color: '#c2410c',
    business: { name: 'Taberna El Molino', slogan: 'Cocina de la tierra — reserva tu mesa o mira la carta', phone: '600 789 012', address: 'Calle Real 1, La Carlota' },
    openingHours: { 0: [['12:00', '17:00']], 1: null, 2: [['12:00', '16:00'], ['19:00', '23:30']], 3: [['12:00', '16:00'], ['19:00', '23:30']], 4: [['12:00', '16:00'], ['19:00', '23:30']], 5: [['12:00', '16:00'], ['19:00', '23:59']], 6: [['12:00', '23:59']] },
    services: [
      ['Reserva de mesa (2 personas)', 90, 0, 'Terraza o salón'],
      ['Reserva de mesa (4 personas)', 90, 0, 'Terraza o salón'],
      ['Reserva grupo (8+ personas)', 120, 0, 'Menú de grupo disponible'],
      ['Encargo para recoger', 30, 0, 'Pide y recoge sin esperar'],
    ],
    team: [['Antonio Vega', 'Sala y reservas'], ['Rosa Medina', 'Cocina'], ['Fran Soto', 'Barra']],
    catalog: [
      ['Salmorejo cordobés', 'Entrantes', 7, 'Con jamón y huevo'],
      ['Flamenquín de la casa', 'Platos', 12, 'Receta de la abuela'],
      ['Rabo de toro', 'Platos', 16, 'Guiso lento'],
      ['Berenjenas con miel', 'Entrantes', 8, 'De la huerta'],
      ['Tarta de queso', 'Postres', 6, 'Horneada a diario'],
      ['Menú del día', 'Menús', 13, 'Lunes a viernes, bebida incluida'],
      ['Menú de grupo', 'Menús', 25, 'Desde 8 personas'],
    ],
    reviewTexts: [
      'El flamenquín, espectacular. Y reservamos mesa en un minuto.',
      'Carta con QR clara, precios a la vista.',
      'Trato de pueblo, comida de verdad.',
      'El menú del día es imbatible por ese precio.',
    ],
  },
  generico: {
    label: 'Negocio local genérico', emoji: '🏪', color: '#334155',
    business: { name: 'Tu Negocio Local', slogan: 'Reservas, carta y reseñas en un solo enlace', phone: '600 000 000', address: 'Tu calle 1, Tu pueblo' },
    openingHours: standardHours,
    services: [
      ['Cita estándar', 30, 20, 'Servicio principal'],
      ['Cita larga', 60, 35, 'Con más tiempo'],
      ['Primera visita', 30, 0, 'Sin compromiso'],
    ],
    team: [['Ana Ejemplo', 'Responsable'], ['Luis Ejemplo', 'Equipo']],
    catalog: [
      ['Producto destacado', 'Catálogo', 15, 'Descripción breve'],
      ['Pack ahorro', 'Catálogo', 39, 'Lo más vendido'],
      ['Tarjeta regalo', 'Catálogo', 25, 'Para regalar'],
    ],
    reviewTexts: [
      'Muy buen servicio, repetiré.',
      'Reservar fue facilísimo.',
      'Trato cercano y profesional.',
    ],
  },
};

export const SECTOR_KEYS = Object.keys(SECTORS);
