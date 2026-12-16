claude# Levantar los sitios en servidor local

Ambos sitios son estáticos (HTML + CSS + JS), así que basta con el servidor HTTP
integrado de Python. No requiere instalar nada adicional.

## 1. `ah-medida.html` (puerto 16000)

```bash
cd /Users/juanruiz/PycharmProjects/ah-medida/html
python3 -m http.server 16000
```

Abrir en el navegador:

```
http://localhost:16000/ah-medida.html
```

## 2. `ah-medida_cl` (puerto 16001)

```bash
cd /Users/juanruiz/PycharmProjects/ah-medida/html/ah-medida_cl
python3 -m http.server 16001
```

Abrir en el navegador:

```
http://localhost:16001/index.html
```

## Notas

- Cada comando queda corriendo en primer plano; usar `Ctrl+C` en esa terminal para detenerlo,
  o ejecutarlo en segundo plano (`&` al final del comando) si se necesitan ambos sitios a la vez.
- Los puertos 16000 y 16001 son arbitrarios; si están ocupados, usar cualquier otro puerto libre
  cambiando el número al final del comando.
- `ah-medida_cl` tiene dependencias propias en `vendor/` (GSAP y Tailwind), por lo que debe
  servirse desde su propia carpeta y no desde `html/` directamente.

## Páginas de clientes

- **Llanero Burger**: con el servidor de `ah-medida_cl` levantado, abrir
  `http://localhost:16001/clientes/llanero-burger/index.html` (o la pestaña "Llanero Burger" del menú).
