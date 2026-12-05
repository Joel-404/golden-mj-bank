# Golden MJ Bank

Aplicación bancaria demo hecha con Angular, con estética oscura de lujo (fondos negros, animaciones de ondas doradas y partículas brillantes).

> Proyecto demo: los datos son de ejemplo y están todos en `src/app/core/data/datos-demo.ts`. La integración con Supabase / golden-DB está planeada.

## Funcionalidades

**Cajero (escritorio)**

- **Retiro** con montos rápidos tipo botón lateral, "Otro valor" con teclado (también el del computador), confirmación, PIN con 3 intentos, animación del dispensador sacando los billetes y recibo impreso.
- **Retiro rápido** de $100.000 desde el menú (salta directo a confirmar).
- **Consignación**: se insertan billetes en la ranura, el cajero los cuenta y pide confirmar.
- **Saldo** con número que "corre", ojo para ocultarlo, desglose y barras de entradas vs. salidas del mes.
- **Movimientos** con filtros, agrupados por día y con detalle desplegable.
- **Sesión segura**: se cierra sola tras 90 s de inactividad (aviso a los 20 s) y al finalizar sale la tarjeta.

**App móvil (marco de iPhone con Dynamic Island)**

- Saldo, transacciones, tarjetas y accesos rápidos; carrusel Home / Ahorros / Amigos.
- Vistas expandibles (Rangos, Cartera, Metas, Estadísticas, Mapa, Soporte, Configuración) que se abren como un círculo desde el botón tocado.
- Cartera con PIN validado y tarjeta que gira al revelar los datos.
- Mover dinero entre saldo y ahorros con confirmación animada.

El cajero y la app comparten el mismo saldo: un retiro en el cajero se ve en el celular.

## Tecnologías

- Angular 21 (standalone, signals, control flow `@if/@for`, `animate.enter/leave`, rutas lazy, SSR)
- TypeScript
- CSS con animaciones propias (sin librerías de animación)
- Vitest para pruebas unitarias

## Arquitectura

```
src/
├── styles.css                 # reset + importa los estilos globales
├── styles/
│   ├── tokens.css             # colores, fuentes y curvas de animación
│   └── ui-compartida.css      # piezas usadas por varios componentes
└── app/
    ├── app.routes.ts          # rutas lazy + authGuard
    ├── core/                  # lógica de negocio, sin UI
    │   ├── models/            # interfaces del dominio (Movimiento, Tarjeta...)
    │   ├── data/              # datos de demostración (un solo lugar)
    │   ├── services/          # CuentaService, SesionService, PerfilService...
    │   └── guards/            # authGuard
    ├── shared/                # piezas reutilizables
    │   ├── ui/                # gold-waves, device-frame, pin-dots, numeric-keypad, success-check
    │   ├── pipes/             # cop, fechaRelativa
    │   └── directives/        # gmCountUp
    └── features/              # un módulo por funcionalidad
        ├── auth/              # login-form compartido + login escritorio y móvil
        ├── cajero/            # shell, pantallas (menu, retirar, ingresar, saldo, movimientos) y componentes
        └── movil/             # dashboard, páginas, componentes y vistas
```

Reglas que sigue el proyecto:

- **Un componente, una responsabilidad.** Ningún archivo pasa de ~360 líneas (antes el dashboard móvil sumaba más de 3.000).
- **El estado vive en servicios con signals**, no en los componentes. `CuentaService` es la única fuente de verdad del dinero.
- **Los componentes de `shared/` no saben nada del banco**: reciben datos por `input()` y avisan por `output()`.
- **Cada módulo se carga solo cuando se usa** (`loadComponent` / `loadChildren`).

## Cómo ejecutarlo

Requiere Node.js y Angular CLI.

```bash
npm install
npm start
```

Luego abre `http://localhost:4200/`. Usa cualquier usuario y un PIN de 4 dígitos; ese mismo PIN es el que pide el cajero para retirar y la cartera para mostrar las tarjetas.

```bash
npm test         # pruebas unitarias
npm run build    # build de producción
```

## Autor

**Joel Mina Orejuela**
[LinkedIn](https://www.linkedin.com/in/joel-mina-4991312b7/) · [GitHub](https://github.com/Joel-404)
