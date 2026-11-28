# Golden MJ Bank

Aplicación bancaria demo hecha con Angular, con estética oscura de lujo (fondos negros, animaciones de ondas doradas y partículas brillantes).

> Proyecto demo: los datos son de ejemplo y están marcados en el código. La integración con Supabase está planeada.

## Funcionalidades

- **Login** con animaciones de ingreso de PIN.
- **Interfaz de cajero (escritorio):** panel principal tipo cajero automático.
- **Versión móvil:** dashboard dentro de un marco de iPhone con Dynamic Island.
- **Carrusel horizontal** para navegar entre páginas.
- **Popover flotante** para transferencias.

## Tecnologías

- Angular 21 (componentes standalone)
- TypeScript
- CSS con animaciones personalizadas

## Estructura

```
src/app/
├── auth/login/                  # Login de escritorio
├── cajero/dashboard-cajero/     # Interfaz de cajero
└── app-movil/
    ├── login-movil/             # Login móvil
    └── dashboard-movil/         # Dashboard móvil (marco de iPhone)
```

## Cómo ejecutarlo

Requiere Node.js y Angular CLI.

```bash
npm install
npm start
```

Luego abre `http://localhost:4200/` en el navegador.

## Autor

**Joel Mina Orejuela**
[LinkedIn](https://www.linkedin.com/in/joel-mina-4991312b7/) · [GitHub](https://github.com/Joel-404)
