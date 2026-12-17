/* Datos de muestra. Se cargan en la "base de datos" del navegador la primera vez.
   La forma de cada objeto es la misma que devolverá la API REST de Django más adelante. */
window.SEED = (function () {
  const comboBurger = [
    { id: 'solo', label: 'Solo el plato', delta: 0, desc: '' },
    { id: 'combo', label: 'Combo', delta: 2.5, desc: 'Papas medianas + refresco 355 ml' },
    { id: 'combo-xl', label: 'Combo XL', delta: 4, desc: 'Papas grandes + refresco 1 L' }
  ];
  const salsas = [
    { id: 'ajo', label: 'Salsa de ajo', price: 0 },
    { id: 'bbq', label: 'Salsa BBQ', price: 0 },
    { id: 'tartara', label: 'Salsa tártara', price: 0 },
    { id: 'picante', label: 'Picante de la casa', price: 0 }
  ];
  const extrasBurger = [
    { id: 'queso', label: 'Queso amarillo extra', price: 0.75 },
    { id: 'tocineta', label: 'Tocineta', price: 1 },
    { id: 'huevo', label: 'Huevo frito', price: 0.6 },
    { id: 'cebolla', label: 'Cebolla caramelizada', price: 0.5 },
    { id: 'carne', label: 'Carne extra', price: 1.75 }
  ];
  // Refresco incluido en el pedido: el cliente elige un sabor (obligatorio, sin costo)
  const refrescos = [
    { id: 'coca-cola', label: 'Coca-Cola' },
    { id: '7up', label: '7up' },
    { id: 'golden', label: 'Golden' },
    { id: 'frescolita', label: 'Frescolita' }
  ];

  const L = n => 'assets/img/' + n; // fotos propias de Llanero Burger
  const M = n => 'assets/img/menu/' + n; // imágenes recortadas de los carteles del local (provisionales)
  // Menú real según los carteles del local. price: null y stock: 0 = no disponible por el momento (marcado con X en el cartel)
  const categories = [
    { id: 'pepitos', name: 'Pepitos' },
    { id: 'hamburguesas', name: 'Hamburguesas' },
    { id: 'shawarmas', name: 'Shawarmas' },
    { id: 'perros', name: 'Perros calientes' },
    { id: 'parrillas', name: 'Parrillas' },
    { id: 'salchipapas', name: 'Salchipapas' },
    { id: 'promociones', name: 'Promociones' },
    { id: 'raciones', name: 'Raciones' },
    { id: 'bebidas', name: 'Bebidas' }
  ];

  const products = [
    // Pepitos
    { id: 16, name: 'Pepito Navideño', category: 'pepitos', price: 12, offerPrice: null, stock: 30, featured: true,
      description: 'Edición de Navidad: pan largo bien cargado de carne, pollo y lomito, maíz, aguacate, queso, papitas y salsa de la casa. ¡Pura mermelada!',
      images: [L('pepito-navideno.jpg'), L('pepito-salsa.jpg'), L('pepito-queso.jpg')], video: '../../assets/media/llanero/pepito_navideno.mp4', sizes: [], combos: [], adicionales: [], refrescos, extras: extrasBurger },
    { id: 20, name: 'Pepito de Pollo', category: 'pepitos', price: 11.5, offerPrice: null, stock: 30, featured: false,
      description: 'Pan largo relleno de pollo a la plancha.', images: [M('pepito-pollo.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 21, name: 'Pepito de Solomo', category: 'pepitos', price: 11.5, offerPrice: null, stock: 30, featured: false,
      description: 'Pan largo relleno de solomo a la plancha.', images: [M('pepito-solomo.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 22, name: 'Pepito Mixto', category: 'pepitos', price: 13, offerPrice: null, stock: 30, featured: false,
      description: 'Pan largo relleno de pollo y solomo.', images: [M('pepito-mixto.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 23, name: 'Pepito Parrillero', category: 'pepitos', price: 14, offerPrice: null, stock: 30, featured: true,
      description: 'Pan largo relleno al estilo parrillero.', images: [M('pepito-parrillero.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 24, name: 'Pepito Coleado', category: 'pepitos', price: 18, offerPrice: null, stock: 30, featured: true,
      description: 'El pepito más cargado de la casa.', images: [M('pepito-coleado.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    // Hamburguesas
    { id: 19, name: 'La 4.99$', category: 'hamburguesas', price: 4.99, offerPrice: null, stock: 30, featured: true,
      description: 'Hamburguesa con chuleta, pollo, jamón, huevo, queso amarillo, aguacate y queso fundido, acompañada de papitas. ¡Pura mermelada!',
      images: [L('la-499-cerca.jpg'), L('la-499-armando.jpg'), L('la-499-tres.jpg'), L('la-499-preparando.jpg'), L('la-499.jpg')], video: '../../assets/media/llanero/parrillera.mp4', sizes: [], combos: comboBurger, adicionales: salsas, extras: extrasBurger },
    { id: 25, name: 'Hamburguesa de Carne', category: 'hamburguesas', price: 6, offerPrice: null, stock: 30, featured: false,
      description: 'Hamburguesa de carne.', images: [M('hamburguesa-carne.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 26, name: 'Hamburguesa de Pollo', category: 'hamburguesas', price: 7, offerPrice: null, stock: 30, featured: false,
      description: 'Hamburguesa de pollo.', images: [M('hamburguesa-pollo.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 27, name: 'Hamburguesa de Chorizo', category: 'hamburguesas', price: 6, offerPrice: null, stock: 30, featured: false,
      description: 'Hamburguesa de chorizo.', images: [M('hamburguesa-chorizo.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 28, name: 'Hamburguesa Chuleta Pollo', category: 'hamburguesas', price: 10, offerPrice: null, stock: 30, featured: false,
      description: 'Hamburguesa de chuleta y pollo.', images: [M('hamburguesa-chuleta-pollo.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 29, name: 'Hamburguesa de Chuleta', category: 'hamburguesas', price: 8, offerPrice: null, stock: 30, featured: false,
      description: 'Hamburguesa de chuleta.', images: [M('hamburguesa-chuleta.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 30, name: 'Hamburguesa Mixta', category: 'hamburguesas', price: 9, offerPrice: null, stock: 30, featured: false,
      description: 'Hamburguesa mixta.', images: [M('hamburguesa-mixta.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 31, name: 'Hamburguesa Doble Carne', category: 'hamburguesas', price: 9, offerPrice: null, stock: 30, featured: true,
      description: 'Hamburguesa con doble carne.', images: [M('hamburguesa-doble-carne.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    // Shawarmas
    { id: 32, name: 'Shawarma de Pollo', category: 'shawarmas', price: 7, offerPrice: null, stock: 30, featured: false,
      description: 'Shawarma de pollo.', images: [M('shawarma-pollo.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 33, name: 'Shawarma de Solomo', category: 'shawarmas', price: 7, offerPrice: null, stock: 30, featured: false,
      description: 'Shawarma de solomo.', images: [M('shawarma-solomo.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 34, name: 'Shawarma Callejero', category: 'shawarmas', price: 10, offerPrice: null, stock: 30, featured: false,
      description: 'Shawarma callejero.', images: [M('shawarma-callejero.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 35, name: 'Shawarma Mixto', category: 'shawarmas', price: 8.5, offerPrice: null, stock: 30, featured: true,
      description: 'Shawarma de carne y pollo.', images: [M('shawarma-mixto.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    // Perros calientes
    { id: 36, name: 'Perro Normal', category: 'perros', price: 1.5, offerPrice: null, stock: 30, featured: false,
      description: 'Perro caliente normal.', images: [M('perro-normal.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 37, name: 'Perro Especial', category: 'perros', price: 2.5, offerPrice: null, stock: 30, featured: false,
      description: 'Perro caliente especial.', images: [M('perro-especial.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 38, name: 'Perra Loca', category: 'perros', price: 5, offerPrice: null, stock: 30, featured: false,
      description: 'Perro caliente "perra loca".', images: [M('perro-perra-loca.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 39, name: 'Perro Burro', category: 'perros', price: 7, offerPrice: null, stock: 30, featured: false,
      description: 'Perro caliente burro, tamaño grande.', images: [M('perro-burro.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 40, name: 'Perro Llanero', category: 'perros', price: 6, offerPrice: null, stock: 30, featured: true,
      description: 'Perro caliente llanero.', images: [M('perro-llanero.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 41, name: 'Perro Parrillero', category: 'perros', price: 8, offerPrice: null, stock: 30, featured: false,
      description: 'Perro caliente parrillero.', images: [M('perro-parrillero.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    // Parrillas
    { id: 42, name: 'Parrilla 1 Persona', category: 'parrillas', price: 12, offerPrice: null, stock: 30, featured: false,
      description: 'Parrilla para una persona.', images: [M('parrilla-1-persona.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 43, name: 'Parrilla 2 Personas', category: 'parrillas', price: 17, offerPrice: null, stock: 30, featured: false,
      description: 'Parrilla para dos personas.', images: [M('parrilla-2-personas.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 44, name: 'Parrilla Familiar', category: 'parrillas', price: 30, offerPrice: null, stock: 30, featured: true,
      description: 'Parrilla para compartir en familia.', images: [M('parrilla-familiar.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    // Salchipapas
    { id: 45, name: 'Salchipapa', category: 'salchipapas', price: null, offerPrice: null, stock: 0, featured: false,
      description: 'Papas fritas con salchicha.', images: [M('salchipapa.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 46, name: 'Salchipollo', category: 'salchipapas', price: null, offerPrice: null, stock: 0, featured: false,
      description: 'Papas fritas con salchicha y pollo.', images: [M('salchipollo.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 47, name: 'Salchifull', category: 'salchipapas', price: null, offerPrice: null, stock: 0, featured: false,
      description: 'Papas fritas con salchicha y de todo un poco.', images: [M('salchifull.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    // Promociones
    { id: 53, name: 'Promo 63', category: 'promociones', price: 5, offerPrice: null, stock: 30, featured: true,
      description: '2 shawarmas mixtos: carne y pollo aliño salteado, lechuga, tomate y papa rallada. A tasa de euro.', images: [M('promo-63.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 54, name: 'Promo 64', category: 'promociones', price: 13, offerPrice: null, stock: 30, featured: false,
      description: '3 shawarmas mixtos: carne y pollo aliño salteado, lechuga, tomate y papa rallada, más ración de papas fritas. A tasa de euro.', images: [M('promo-64.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 55, name: 'Promo de Perro', category: 'promociones', price: 12, offerPrice: null, stock: 30, featured: false,
      description: '12 perros con cebolla, papa, repollo y salsa, más un refresco de litro. A tasa de euro.', images: [M('promo-perro.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 56, name: 'Promo Loca', category: 'promociones', price: 10, offerPrice: null, stock: 30, featured: false,
      description: 'Disponible martes y domingos. 2 shawarmas mixtos (carne y pollo aliño salteado, lechuga, tomate y papa), 2 burgers de pollo (papa rallada, jamón y queso) y 1 refresco de litro. A tasa de euro.', images: [M('promo-loca.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 57, name: 'Promo Delivery', category: 'promociones', price: 12, offerPrice: null, stock: 30, featured: true,
      description: '2 shawarmas mixtos (carne y pollo aliño salteado, lechuga, tomate y papa), 2 burgers de pollo (papa rallada, jamón y queso), 3 perros normales (repollo, cebolla, papa rallada y salsa) y 1 refresco de litro. A tasa de euro.', images: [M('promo-delivery.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    // Raciones
    { id: 48, name: 'Papas Fritas', category: 'raciones', price: null, offerPrice: null, stock: 0, featured: false,
      description: 'Ración de papas fritas.', images: [M('papas-fritas.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    // Bebidas
    { id: 49, name: 'Refresco Pequeño', category: 'bebidas', price: 1, offerPrice: null, stock: 30, featured: false,
      description: 'Refresco personal.', images: [M('refresco-pequeno.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 50, name: 'Pepsi', category: 'bebidas', price: 2, offerPrice: null, stock: 30, featured: false,
      description: 'Refresco Pepsi.', images: [M('pepsi.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 51, name: 'Agua', category: 'bebidas', price: null, offerPrice: null, stock: 0, featured: false,
      description: 'Botella de agua.', images: [M('agua.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 52, name: 'Speed Max', category: 'bebidas', price: null, offerPrice: null, stock: 0, featured: false,
      description: 'Bebida energética.', images: [M('speed-max.jpg')], sizes: [], combos: [], adicionales: [], extras: [] }
  ];

  const users = [
    { id: 1, name: 'Cliente Demo', email: 'cliente@orbita.test', password: 'cliente1234', role: 'cliente', phone: '0414 1234567', address: 'Av. Principal de Las Mercedes, Edif. Sol, piso 3', city: 'Caracas' },
    { id: 2, name: 'Admin Llanero Burger', email: 'admin@orbita.test', password: 'admin1234', role: 'admin', phone: '0412 7654321', address: '', city: 'Caracas' }
  ];

  const daysAgo = d => new Date(Date.now() - d * 864e5).toISOString();
  const orders = [
    { code: 'AHM-001038', userId: 1, createdAt: daysAgo(9), status: 'entregado',
      items: [{ productId: 31, name: 'Hamburguesa Doble Carne', qty: 2, unitPrice: 9, options: '' }],
      shipping: { name: 'Cliente Demo', email: 'cliente@orbita.test', phone: '0414 1234567', address: 'Av. Principal de Las Mercedes, Edif. Sol, piso 3', city: 'Caracas', method: 'delivery', payment: 'pago-movil', notes: '' },
      subtotal: 18, delivery: 2, total: 20 },
    { code: 'AHM-001039', userId: 1, createdAt: daysAgo(3), status: 'enviado',
      items: [{ productId: 22, name: 'Pepito Mixto', qty: 1, unitPrice: 13, options: '' }, { productId: 37, name: 'Perro Especial', qty: 2, unitPrice: 2.5, options: '' }],
      shipping: { name: 'Cliente Demo', email: 'cliente@orbita.test', phone: '0414 1234567', address: 'Av. Principal de Las Mercedes, Edif. Sol, piso 3', city: 'Caracas', method: 'delivery', payment: 'zelle', notes: 'Tocar el timbre 2 veces' },
      subtotal: 18, delivery: 2, total: 20 },
    { code: 'AHM-001040', userId: null, createdAt: daysAgo(0.2), status: 'pendiente',
      items: [{ productId: 43, name: 'Parrilla 2 Personas', qty: 1, unitPrice: 17, options: '' }],
      shipping: { name: 'María Pérez', email: 'maria@correo.test', phone: '0424 5550000', address: 'Calle 4, Casa 12, La Urbina', city: 'Caracas', method: 'retiro', payment: 'efectivo', notes: '' },
      subtotal: 17, delivery: 0, total: 17 }
  ];

  return { categories, products, users, orders, nextOrder: 1041, nextProduct: 58, nextUser: 3,
    images: ['pepito-pollo.jpg', 'pepito-solomo.jpg', 'pepito-mixto.jpg', 'pepito-parrillero.jpg', 'pepito-coleado.jpg', 'hamburguesa-carne.jpg', 'hamburguesa-pollo.jpg', 'hamburguesa-chorizo.jpg', 'hamburguesa-chuleta-pollo.jpg', 'hamburguesa-chuleta.jpg', 'hamburguesa-mixta.jpg', 'hamburguesa-doble-carne.jpg', 'shawarma-pollo.jpg', 'shawarma-solomo.jpg', 'shawarma-callejero.jpg', 'shawarma-mixto.jpg', 'perro-normal.jpg', 'perro-especial.jpg', 'perro-perra-loca.jpg', 'perro-burro.jpg', 'perro-llanero.jpg', 'perro-parrillero.jpg', 'parrilla-1-persona.jpg', 'parrilla-2-personas.jpg', 'parrilla-familiar.jpg', 'salchipapa.jpg', 'salchipollo.jpg', 'salchifull.jpg', 'promo-63.jpg', 'promo-64.jpg', 'promo-perro.jpg', 'promo-loca.jpg', 'promo-delivery.jpg', 'papas-fritas.jpg', 'refresco-pequeno.jpg', 'pepsi.jpg', 'agua.jpg', 'speed-max.jpg'].map(n => 'assets/img/menu/' + n) };
})();
