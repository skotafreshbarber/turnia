# TURNIA by Skota

Panel administrativo local. Se probó con Node 24.19. Desde la carpeta del repositorio ejecuta `npm ci` y `npm run dev`. Abre la dirección local de Vite. La vista pública anterior sigue disponible en `/reservar` como demostración.

Comienza en Configuración para editar nombre, foto, horario y descanso. Registra tus clientes, servicios y barberos antes de agendar. Las citas completadas suman a los ingresos del día programado. Las citas canceladas liberan el horario. La agenda conserva el precio y duración registrados al reservar.

El servidor local guarda la información en `.turnia/agenda.sqlite`, excluida de Git. Para respaldarla, detén el servidor y copia la carpeta .turnia. La API acepta conexiones de la computadora local. Publicar la carpeta dist por sí sola no proporciona almacenamiento, cuentas de usuario ni sincronización entre dispositivos.

Verificación: `npm run build`, `npm run lint`, `node --test tests/agenda.test.mjs`.

## Plantilla original

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
