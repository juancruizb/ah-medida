/* Datos de muestra. Se cargan en la "base de datos" del navegador la primera vez.
   La forma de cada objeto es la misma que devolverá la API REST de Django más adelante. */
window.SEED = (function () {
  const I = n => '../../assets/img/' + n;
  const burgerSizes = [
    { id: 'sencilla', label: 'Sencilla', delta: -2 },
    { id: 'doble', label: 'Doble', delta: -1 },
    { id: 'triple', label: 'Triple', delta: 0 }
  ];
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
  const extrasPerro = [
    { id: 'queso', label: 'Queso rallado extra', price: 0.5 },
    { id: 'tocineta', label: 'Tocineta', price: 0.8 },
    { id: 'papitas', label: 'Papitas rayadas', price: 0.3 }
  ];

  const L = n => 'assets/img/' + n; // fotos propias de Llanero Burger
  const categories = [
    { id: 'pepitos', name: 'Pepitos' },
    { id: 'hamburguesas', name: 'Hamburguesas' },
    { id: 'pollo', name: 'Pollo' },
    { id: 'combos', name: 'Combos' },
    { id: 'perros', name: 'Perros calientes' },
    { id: 'sandwiches', name: 'Sándwiches' },
    { id: 'acompanantes', name: 'Acompañantes' },
    { id: 'bebidas', name: 'Bebidas' }
  ];

  const products = [
    { id: 16, name: 'Pepito Navideño', category: 'pepitos', price: 9.99, offerPrice: null, stock: 30, featured: true,
      description: 'Edición de Navidad: pan largo relleno de carne, pollo y lomito, maíz, aguacate, papitas y salsa de la casa por encima.',
      images: [L('pepito-navideno.jpg'), L('pepito-salsa.jpg'), L('pepito-queso.jpg')], sizes: [], combos: comboBurger, adicionales: salsas, extras: extrasBurger },
    { id: 17, name: 'Pepito Llanero', category: 'pepitos', price: 8.49, offerPrice: null, stock: 30, featured: true,
      description: 'Pan largo con carne mechada a la plancha, ensalada, papitas rayadas y salsas de la casa.',
      images: [L('pepito-salsa.jpg'), L('pepito-navideno.jpg')], sizes: [], combos: comboBurger, adicionales: salsas, extras: extrasBurger },
    { id: 18, name: 'Pepito Full Queso', category: 'pepitos', price: 8.99, offerPrice: 7.99, stock: 20, featured: true,
      description: 'Pepito de carne cubierto de queso cheddar rallado de punta a punta.',
      images: [L('pepito-queso.jpg'), L('pepito-salsa.jpg')], sizes: [], combos: comboBurger, adicionales: salsas, extras: extrasBurger },
    { id: 1, name: 'La Triple', category: 'hamburguesas', price: 7.99, offerPrice: null, stock: 24, featured: true,
      description: 'Tres carnes smash, queso fundido, tocineta crujiente, huevo y cebolla caramelizada en pan de la casa con pimienta.',
      images: [I('triple.jpg'), I('triple-cheese.jpg'), I('hero.jpg')], sizes: burgerSizes, combos: comboBurger, adicionales: salsas, extras: extrasBurger },
    { id: 2, name: 'La Doble Bacon', category: 'hamburguesas', price: 6.49, offerPrice: 5.49, stock: 18, featured: true,
      description: 'Dos carnes, doble queso y tocineta en pan brioche. La favorita de la casa.',
      images: [I('triple-cheese.jpg'), I('triple.jpg')], sizes: burgerSizes.slice(0, 2).map(s => ({ ...s, delta: s.delta + 1 })), combos: comboBurger, adicionales: salsas, extras: extrasBurger },
    { id: 3, name: 'Clásica de la Casa', category: 'hamburguesas', price: 4.99, offerPrice: 3.99, stock: 30, featured: false,
      description: 'Carne, queso amarillo, lechuga, tomate y salsas. Sencilla y bien hecha.',
      images: [I('hero.jpg'), I('triple.jpg')], sizes: [], combos: comboBurger, adicionales: salsas, extras: extrasBurger },
    { id: 4, name: 'Combo Pollo Frito', category: 'pollo', price: 19.99, offerPrice: null, stock: 10, featured: true,
      description: '10 piezas de pollo, ración grande de papas fritas, ensalada rallada, salsas y un refresco de 2 litros.',
      images: [I('combo-pollo.jpg'), I('pollo.jpg'), I('papas.jpg'), I('ensalada.jpg')],
      sizes: [{ id: '6', label: '6 piezas', delta: -6 }, { id: '10', label: '10 piezas', delta: 0 }, { id: '14', label: '14 piezas', delta: 6.5 }],
      combos: [{ id: '7up', label: 'Con 7up 2 L', delta: 0, desc: '' }, { id: 'golden', label: 'Con Golden 2 L', delta: 0, desc: '' }],
      adicionales: salsas, extras: [{ id: 'papas', label: 'Papas grandes extra', price: 2.5 }, { id: 'ensalada', label: 'Ensalada rallada extra', price: 1.25 }] },
    { id: 5, name: 'Pollo Crispy 4 piezas', category: 'pollo', price: 8.99, offerPrice: null, stock: 3, featured: false,
      description: 'Cuatro piezas de pollo empanizado, crujiente por fuera y jugoso por dentro.',
      images: [I('pollo.jpg'), I('combo-pollo.jpg')], sizes: [],
      combos: [{ id: 'solo', label: 'Solo el pollo', delta: 0, desc: '' }, { id: 'combo', label: 'Combo', delta: 2.5, desc: 'Papas medianas + refresco 355 ml' }],
      adicionales: salsas, extras: [{ id: 'pieza', label: 'Pieza extra', price: 2 }] },
    { id: 6, name: 'Combo Imperdible Mixto', category: 'combos', price: 12, offerPrice: null, stock: 8, featured: true,
      description: 'Cuatro perros calientes con queso rallado, tres sándwiches variados y un refresco Golden de 2 litros.',
      images: [I('mixto.jpg'), I('hotdog.jpg'), I('sandwich.jpg'), I('golden.jpg')], sizes: [],
      combos: [{ id: 'golden', label: 'Con Golden 2 L', delta: 0, desc: '' }, { id: '7up', label: 'Con 7up 2 L', delta: 0, desc: '' }],
      adicionales: salsas, extras: [{ id: 'perro', label: 'Perro caliente extra', price: 2 }, { id: 'papas', label: 'Papas grandes', price: 2.5 }] },
    { id: 7, name: 'Combo Familiar Burger', category: 'combos', price: 24.99, offerPrice: 21.99, stock: 6, featured: true,
      description: 'Cuatro hamburguesas clásicas, dos raciones grandes de papas y un refresco de 2 litros.',
      images: [I('triple.jpg'), I('papas.jpg'), I('refresco7.jpg')], sizes: [],
      combos: [{ id: '7up', label: 'Con 7up 2 L', delta: 0, desc: '' }, { id: 'golden', label: 'Con Golden 2 L', delta: 0, desc: '' }],
      adicionales: salsas, extras: [{ id: 'triple', label: 'Cambiar una por La Triple', price: 3 }] },
    { id: 8, name: 'Perro Caliente Especial', category: 'perros', price: 2.99, offerPrice: null, stock: 40, featured: true,
      description: 'Salchicha, repollo, papitas, salsas y una montaña de queso rallado.',
      images: [I('hotdog.jpg'), I('mixto.jpg')], sizes: [{ id: 'normal', label: 'Normal', delta: 0 }, { id: 'jumbo', label: 'Jumbo', delta: 1.2 }],
      combos: [], adicionales: salsas, extras: extrasPerro },
    { id: 9, name: 'Perro Gigante', category: 'perros', price: 3.99, offerPrice: 3.49, stock: 0, featured: false,
      description: 'Pan de 30 cm, doble salchicha y queso gratinado.',
      images: [I('hotdog.jpg')], sizes: [], combos: [], adicionales: salsas, extras: extrasPerro },
    { id: 10, name: 'Sándwich de Pollo Crispy', category: 'sandwiches', price: 5.49, offerPrice: null, stock: 15, featured: true,
      description: 'Pechuga crujiente, lechuga, tomate y salsa de la casa en pan rústico.',
      images: [I('sandwich.jpg'), I('mixto.jpg')], sizes: [],
      combos: [{ id: 'solo', label: 'Solo el sándwich', delta: 0, desc: '' }, { id: 'combo', label: 'Combo', delta: 2.5, desc: 'Papas medianas + refresco 355 ml' }],
      adicionales: salsas, extras: [{ id: 'queso', label: 'Queso extra', price: 0.75 }, { id: 'tocineta', label: 'Tocineta', price: 1 }] },
    { id: 11, name: 'Papas Fritas', category: 'acompanantes', price: 2.99, offerPrice: null, stock: 50, featured: false,
      description: 'Papas cortadas a mano, doradas y con sal.',
      images: [I('papas.jpg')], sizes: [{ id: 'm', label: 'Mediana', delta: -1 }, { id: 'g', label: 'Grande', delta: 0 }],
      combos: [], adicionales: salsas, extras: [{ id: 'queso', label: 'Bañadas en queso', price: 1 }, { id: 'tocineta', label: 'Con tocineta', price: 1 }] },
    { id: 12, name: 'Ensalada Rallada', category: 'acompanantes', price: 1.49, offerPrice: null, stock: 25, featured: false,
      description: 'Repollo y zanahoria rallados con aderezo cremoso.',
      images: [I('ensalada.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 13, name: 'Salsas de la Casa', category: 'acompanantes', price: 0.5, offerPrice: null, stock: 100, featured: false,
      description: 'Envase de salsa de ajo o BBQ para acompañar.',
      images: [I('salsas.jpg')], sizes: [], combos: [], adicionales: [{ id: 'ajo', label: 'Ajo', price: 0 }, { id: 'bbq', label: 'BBQ', price: 0 }], extras: [] },
    { id: 14, name: '7up 2 L', category: 'bebidas', price: 2.49, offerPrice: null, stock: 20, featured: false,
      description: 'Refresco de lima limón, botella de 2 litros, bien frío.',
      images: [I('refresco7.jpg')], sizes: [], combos: [], adicionales: [], extras: [] },
    { id: 15, name: 'Golden Manzana 2 L', category: 'bebidas', price: 2.29, offerPrice: 1.99, stock: 12, featured: false,
      description: 'Refresco sabor manzana, botella de 2 litros.',
      images: [I('golden.jpg')], sizes: [], combos: [], adicionales: [], extras: [] }
  ];

  const users = [
    { id: 1, name: 'Cliente Demo', email: 'cliente@orbita.test', password: 'cliente1234', role: 'cliente', phone: '0414 1234567', address: 'Av. Principal de Las Mercedes, Edif. Sol, piso 3', city: 'Caracas' },
    { id: 2, name: 'Admin Llanero Burger', email: 'admin@orbita.test', password: 'admin1234', role: 'admin', phone: '0412 7654321', address: '', city: 'Caracas' }
  ];

  const daysAgo = d => new Date(Date.now() - d * 864e5).toISOString();
  const orders = [
    { code: 'AHM-001038', userId: 1, createdAt: daysAgo(9), status: 'entregado',
      items: [{ productId: 1, name: 'La Triple', qty: 2, unitPrice: 10.49, options: 'Triple · Combo · Tocineta' }],
      shipping: { name: 'Cliente Demo', email: 'cliente@orbita.test', phone: '0414 1234567', address: 'Av. Principal de Las Mercedes, Edif. Sol, piso 3', city: 'Caracas', method: 'delivery', payment: 'pago-movil', notes: '' },
      subtotal: 20.98, delivery: 2, total: 22.98 },
    { code: 'AHM-001039', userId: 1, createdAt: daysAgo(3), status: 'enviado',
      items: [{ productId: 4, name: 'Combo Pollo Frito', qty: 1, unitPrice: 19.99, options: '10 piezas · Con 7up 2 L' }, { productId: 12, name: 'Ensalada Rallada', qty: 2, unitPrice: 1.49, options: '' }],
      shipping: { name: 'Cliente Demo', email: 'cliente@orbita.test', phone: '0414 1234567', address: 'Av. Principal de Las Mercedes, Edif. Sol, piso 3', city: 'Caracas', method: 'delivery', payment: 'zelle', notes: 'Tocar el timbre 2 veces' },
      subtotal: 22.97, delivery: 2, total: 24.97 },
    { code: 'AHM-001040', userId: null, createdAt: daysAgo(0.2), status: 'pendiente',
      items: [{ productId: 6, name: 'Combo Imperdible Mixto', qty: 1, unitPrice: 12, options: 'Con Golden 2 L' }],
      shipping: { name: 'María Pérez', email: 'maria@correo.test', phone: '0424 5550000', address: 'Calle 4, Casa 12, La Urbina', city: 'Caracas', method: 'retiro', payment: 'efectivo', notes: '' },
      subtotal: 12, delivery: 0, total: 12 }
  ];

  return { categories, products, users, orders, nextOrder: 1041, nextProduct: 19, nextUser: 3,
    images: ['triple.jpg', 'triple-cheese.jpg', 'hero.jpg', 'combo-pollo.jpg', 'pollo.jpg', 'papas.jpg', 'ensalada.jpg', 'salsas.jpg', 'refresco7.jpg', 'mixto.jpg', 'hotdog.jpg', 'sandwich.jpg', 'golden.jpg'].map(I) };
})();
