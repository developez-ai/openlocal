# OpenLocal — Guía de instalación y venta

**Para Antonio · Estudiante DAW · PC con Windows**
Reservas/citas, mini-web pública, catálogo/carta con QR, reseñas con QR, CRM ligero, panel con estadísticas y enlaces de WhatsApp con plantillas, para negocios locales de cualquier sector.

> **Cómo usar esta guía.** La **Parte 1** te lleva desde cero (sin nada instalado) hasta tener OpenLocal funcionando en tu PC, personalizado para un negocio y publicado en internet. La **Parte 2** es el guion para enseñarlo a un cliente en 10 minutos desde el móvil y cerrar la venta sin prometer lo que aún no existe. Sigue los pasos en orden la primera vez; después, cada cliente nuevo te llevará una tarde como mucho.

---

## Antes de empezar: qué es OpenLocal y en qué estado está

OpenLocal es una aplicación web pequeña (React + Vite), de código abierto (licencia MIT), pensada para negocios de barrio: peluquerías y barberías, estética, clínicas, fisioterapia, talleres, gimnasios, bares/restaurantes y un sector genérico. Cada sector trae su color, servicios, equipo, catálogo, horario y reseñas de ejemplo.

Lo que incluye hoy:

- **Mini-web pública del negocio**: servicios con precios, equipo, horario, ubicación, valoración y botones de llamar / WhatsApp / reservar. Es el enlace que se pone en Google Maps, Instagram y el escaparate.
- **Reservas con huecos reales**: servicio → profesional (o «cualquiera») → día → horas libres de verdad (las ocupadas, bloqueadas o pasadas no aparecen) → nombre y teléfono → confirmación. Con «Mis citas» y cancelación buscando por teléfono. Reserva hasta 21 días vista, con 30 minutos de antelación mínima y horario partido.
- **Catálogo / carta QR**: productos, platos, bonos y tarjetas regalo con categorías, buscador y precios. Los QR se generan en el propio panel y se descargan en SVG para imprimir (carta, reservas, reseñas y página del negocio), sin servicios externos de QR.
- **Reseñas**: muro público con media y distribución, formulario con su propio QR/enlace, enlace opcional a las reseñas de Google y moderación (ocultar/borrar) desde el panel.
- **CRM ligero**: cada reserva crea o actualiza la ficha del cliente (historial, gasto, próxima cita, notas internas y etiquetas como VIP o habitual), buscable por nombre, teléfono o etiqueta, con WhatsApp/llamada en un toque.
- **Panel del negocio**: estadísticas de la semana (citas, ocupación, ingresos previstos, valoración, clientes, pendientes), gráfico de 7 días, agenda por día/semana con estados (pendiente → confirmada → completada / cancelada / no presentado), bloqueo de huecos, edición de servicios/equipo/catálogo y ajustes de marca.
- **WhatsApp sin API de pago**: plantillas editables con variables (`{negocio}`, `{cliente}`, `{servicio}`, `{fecha}`, `{hora}`, `{enlace}`) para reserva, confirmación, recordatorio manual y petición de reseña. OpenLocal abre WhatsApp con el mensaje ya escrito mediante enlaces `wa.me`; tú lo revisas y pulsas enviar. Coste cero por mensaje.

### Estado honesto (importante antes de vender)

> **Aviso de estado.** Hoy OpenLocal funciona en **modo demo local**: los datos de ejemplo viven en el navegador (`localStorage`), sin backend ni cuentas. El esquema de base de datos para producción (`supabase/schema.sql`, Postgres con Row Level Security) ya está escrito y documentado, pero **el frontend todavía no se conecta a Supabase**: esa conexión (carga pública, reserva/cancelación/reseña mediante funciones seguras, acceso del dueño con contraseña y sincronización del panel) es la tarea principal pendiente.
>
> En la práctica: hoy puedes **enseñar, personalizar y publicar la demo** de un negocio, y dejar su proyecto Supabase creado y preparado con los pasos de esta guía. **No vendas todavía «reservas reales compartidas entre dispositivos» como algo funcionando** hasta que la conexión esté hecha y pase la lista de comprobación final con un proyecto real. Vende la puesta en marcha y el piloto con esa honestidad: es lo que te diferencia de quien promete humo.

Demo en vivo para enseñar sin instalar nada: `https://developez-ai.github.io/openlocal/` (datos ficticios; se puede cambiar de sector dentro de la demo).

---

# Parte 1 — Instalación paso a paso desde cero (Windows)

## 1. Requisitos: qué instalar y qué cuentas crear

Necesitas un PC con Windows 10/11 y conexión a internet. Todo lo de esta guía es gratuito.

### 1.1. Instala estos tres programas (en este orden)

1. **Node.js LTS** (versión 18 o superior; elige siempre la marcada «LTS», no la «Current»): descárgalo de `https://nodejs.org`, instala con las opciones por defecto y reinicia el PC si te lo pide. Node incluye `npm`, que es quien instala las dependencias del proyecto.
2. **Git para Windows**: descárgalo de `https://git-scm.com/download/win` e instala con las opciones por defecto. Sirve para descargar (clonar) el proyecto y subir tus cambios a GitHub.
3. **Visual Studio Code**: descárgalo de `https://code.visualstudio.com` e instala con las opciones por defecto. Es el editor donde tocarás la personalización; su terminal integrada (menú *Terminal → Nueva terminal*) te ahorra abrir ventanas aparte.

### 1.2. Comprueba que todo responde

Abre **PowerShell** (tecla Windows, escribe `PowerShell`, Enter) y ejecuta estos tres comandos, uno a uno:

```powershell
node --version
npm --version
git --version
```

Cada uno debe responder con un número de versión (por ejemplo `v20.x.x`). Si alguno dice «no se reconoce como un comando», cierra PowerShell, vuelve a abrirlo y repite; si sigue fallando, reinstala ese programa marcando la opción de añadirlo al PATH.

> **Aviso típico de Windows.** Si al ejecutar `npm` PowerShell responde algo como «la ejecución de scripts está deshabilitada en este sistema», no es un fallo de OpenLocal: es la política de seguridad de PowerShell. Se arregla en el apartado de problemas frecuentes (paso 11.1). Tenlo presente porque ya te ha pasado antes con otros proyectos.

### 1.3. Crea las cuentas gratuitas

1. **GitHub** (`https://github.com`): cuenta gratuita. Aquí vivirá el código y, si quieres, la web publicada gratis con GitHub Pages. Tu usuario actual es `developez-ai`; el repositorio del proyecto es `developez-ai/openlocal`.
2. **Supabase** (`https://supabase.com`): cuenta gratuita (puedes entrar con tu cuenta de GitHub). Aquí irá la base de datos de producción cuando conectes el frontend. No necesitas crear ningún proyecto todavía; lo harás en el paso 6.
3. **Cloudflare** (`https://dash.cloudflare.com`): opcional, solo si prefieres publicar con Cloudflare Pages en vez de GitHub Pages (paso 9). Cuenta gratuita.

> **Seguridad desde el minuto cero.** Usa contraseñas distintas y largas en cada cuenta y activa la verificación en dos pasos en GitHub. Nunca compartas contraseñas ni claves por WhatsApp o correo, ni las escribas en el código. Las claves concretas de Supabase se tratan en el paso 7.

## 2. Descarga el proyecto (clonar el repositorio)

1. Crea una carpeta para tus proyectos, por ejemplo `C:\proyectos`. Evita rutas con espacios o acentos (como `C:\Users\Antonio\Documentos\Mis cosas`): dan problemas con algunas herramientas.
2. Abre PowerShell, entra en esa carpeta y clona el repositorio:

```powershell
cd C:\proyectos
git clone https://github.com/developez-ai/openlocal.git
cd openlocal
```

3. Abre la carpeta en VS Code:

```powershell
code .
```

Si `code` no responde, abre VS Code a mano y usa *Archivo → Abrir carpeta* eligiendo `C:\proyectos\openlocal`.

La estructura que verás es pequeña a propósito:

```text
src/
  config/sectors.js      sectores: marca, servicios, equipo, catálogo, horario
  lib/store.js           capa de datos demo (localStorage)
  lib/whatsapp.js        enlaces wa.me y plantillas
  lib/utils.js           fechas, formatos, estados
  components/Public.jsx  página pública, reserva, carta QR, reseñas
  components/Admin.jsx   panel: estadísticas, agenda, CRM, catálogo, QR, ajustes
  components/Qr.jsx      QR local en SVG
  App.jsx                rutas con almohadilla (#/reservar, #/carta…)
supabase/schema.sql      esquema de producción con seguridad RLS
```

## 3. Instala las dependencias y arranca la demo

En la terminal de VS Code (o en PowerShell, dentro de `C:\proyectos\openlocal`):

```powershell
npm install
npm run dev
```

- `npm install` descarga React, Vite y el generador de QR a la carpeta `node_modules`. La primera vez tarda un minuto o dos; es normal ver muchas líneas.
- `npm run dev` arranca el servidor de desarrollo y te muestra una dirección, normalmente `http://localhost:5173`. Ábrela en tu navegador. Deja esa terminal abierta mientras trabajas; para parar el servidor pulsa `Ctrl + C`.

### 3.1. Prueba la demo como si fueras el cliente

1. En la página pública, cambia de sector con el selector de la demo y mira cómo cambian color, servicios y catálogo (peluquería, estética, clínica, fisio, taller, gimnasio, bar, genérico).
2. Haz una reserva completa: elige servicio, profesional o «cualquiera», día y una hora libre, y deja nombre y teléfono de prueba. Fíjate en que las horas ocupadas o pasadas no aparecen.
3. Entra en «Mis citas», busca por ese teléfono y cancela la cita. Comprueba que el hueco vuelve a estar libre.
4. Abre la carta/catálogo (`#/carta`) y las reseñas (`#/resenas`); deja una reseña de prueba.

### 3.2. Prueba el panel como si fueras el negocio

1. Entra en la vista del negocio/panel (`#/panel`). En modo demo pide un **PIN de demostración: `1234`**.
2. Recorre las pestañas: **Resumen** (estadísticas y gráfico de 7 días), **Agenda** (día/semana, estados, bloqueos), **Clientes** (fichas del CRM), **Catálogo/carta**, **Reseñas** (moderación), **QR y enlaces** (descarga de QR en SVG), **Ajustes** (marca y plantillas de WhatsApp) y **Ayuda**.
3. Confirma la cita de prueba desde la agenda, márcala completada y mira cómo se actualizan el resumen y la ficha del cliente.
4. Prueba un botón de WhatsApp: se abre WhatsApp (web o app) con el mensaje ya escrito según la plantilla. No hace falta enviarlo.

> **El PIN no es seguridad.** El PIN `1234` de la demo es solo una barrera visual para enseñar el panel; cualquiera que conozca el PIN entra, y los datos viven solo en ese navegador. Nunca metas datos reales de clientes en la demo. En producción, el acceso del negocio será con email y contraseña (Supabase Auth), como se prepara en los pasos 6 y 7.
>
> Si la demo se desordena con tus pruebas, usa «Restablecer demo» en el pie de página para volver a los datos iniciales.

## 4. Personaliza OpenLocal para un negocio concreto

Hay dos niveles de personalización. Empieza por el primero; el segundo es para dejar la «semilla» definitiva de un cliente.

### 4.1. Desde el panel (sin tocar código)

Con el PIN `1234`, en el panel puedes ajustar casi todo y ver el resultado al instante:

1. **Ajustes**: nombre del negocio, eslogan, sector, color de marca, teléfono, WhatsApp, dirección y enlace de reseñas de Google.
2. **Servicios y equipo**: añade, edita u oculta servicios (duración y precio) y profesionales.
3. **Catálogo/carta**: productos o platos con categoría y precio; el cliente lo ve al escanear el QR de la carta.
4. **Plantillas de WhatsApp** (en Ajustes): adapta los textos de reserva, confirmación, recordatorio manual y petición de reseña usando las variables `{negocio}`, `{cliente}`, `{servicio}`, `{fecha}`, `{hora}` y `{enlace}`.
5. **QR y enlaces**: descarga en SVG los QR de reservas (escaparate), carta (mesas/mostrador), reseñas (mostrador/ticket) y página del negocio.

Ten en cuenta que en modo demo estos cambios se guardan **solo en tu navegador**. Sirven para enseñar al cliente «su» negocio en la visita, pero no son la instalación definitiva: para eso está el nivel siguiente y, en producción, la base de datos.

### 4.2. En el código (semilla definitiva del cliente)

Para que un despliegue nazca ya con los datos del negocio, edita en VS Code el archivo `src/config/sectors.js`:

1. Localiza el sector del negocio (por ejemplo `peluqueria`, `clinica`, `bar`…) y ajusta su bloque `business`: `name`, `slogan`, `phone` y `address`.
2. Ajusta el `color` del sector al color de marca del negocio (formato hexadecimal, por ejemplo `#0f766e`).
3. Sustituye la lista `services` por los servicios reales: cada línea es `['Nombre', duración_en_minutos, precio_en_euros, 'Descripción corta']`.
4. Sustituye `team` por el equipo real: `['Nombre', 'Puesto']`.
5. Sustituye `catalog` por la carta/catálogo real: `['Nombre', 'Categoría', precio, 'Descripción']`.
6. Ajusta el horario: `openingHours` usa claves de día de la semana (`0` domingo … `6` sábado) con tramos `[['09:00','14:00'], ['16:00','20:00']]` para horario partido, o `null` si ese día cierra. Si el negocio tiene un horario distinto al estándar, define el suyo como hacen los sectores taller o gimnasio en el mismo archivo.
7. Guarda (`Ctrl + S`). Con `npm run dev` en marcha, el navegador se recarga solo. Si no ves los cambios, pulsa «Restablecer demo» en el pie: la demo puede estar mostrando datos guardados anteriormente en tu navegador.

> **Consejo práctico.** Trabaja con una copia del repositorio por cliente (o una rama de Git por cliente) para no mezclar datos de negocios distintos. Anota en un documento simple qué cambiaste para cada uno: te ahorrará horas cuando pidan un ajuste meses después.

## 5. Genera la versión de producción (build)

Cuando la personalización esté lista:

```powershell
npm run build
```

Esto crea la carpeta `dist/` con la web lista para cualquier alojamiento estático. La compilación usa rutas relativas y rutas con almohadilla (`#/reservar`, `#/carta`, `#/resenas`), así que los enlaces profundos de los QR funcionan en GitHub Pages, Cloudflare Pages, Netlify, Vercel o cualquier carpeta, sin configuración de servidor.

Para comprobar el resultado tal como lo verá el cliente:

```powershell
npm run preview
```

y abre la dirección que te muestre. Prueba en el móvil si puedes: es donde lo usarán los clientes del negocio.


## 6. Crea el proyecto Supabase gratuito (base de datos de producción)

Supabase aporta la base de datos Postgres, la seguridad por filas (Row Level Security, RLS) y el acceso con email/contraseña para el dueño. El esquema ya viene escrito en `supabase/schema.sql`: crea las tablas `negocios`, `servicios`, `profesionales`, `catalogo`, `clientes` (CRM), `citas`, `bloqueos` y `resenas`, con funciones seguras para que el público vea solo disponibilidad (nunca nombres ni teléfonos de otros clientes), reserve con validación de solapes y horario, cancele con un token secreto y deje reseñas. El dueño solo accede a lo suyo (`owner_id = auth.uid()`).

> Recuerda el aviso de estado: estos pasos dejan la base de datos **creada y preparada**. La conexión del frontend con Supabase aún está pendiente de programar, así que no des por hecho que la web publicada ya guarda reservas reales hasta completar esa conexión y la comprobación final.

1. Entra en `https://supabase.com`, inicia sesión y pulsa **New project**.
2. Elige la organización, pon un nombre claro (por ejemplo `openlocal-nombre-del-negocio`), genera una **contraseña de base de datos** fuerte y guárdala en un gestor de contraseñas (no en un papel ni en el código). Elige una región europea cercana (por ejemplo West EU) y el plan **Free**. Pulsa **Create new project** y espera a que termine de aprovisionarse (uno o dos minutos).
3. En el menú lateral, entra en **SQL Editor**, abre en VS Code el archivo `supabase/schema.sql`, copia **todo** su contenido, pégalo en el editor y pulsa **Run**. Debe terminar sin errores. El script es idempotente: puedes volver a ejecutarlo sin borrar datos si necesitas actualizarlo.
4. Crea el usuario del negocio: ve a **Authentication → Users → Add user**, introduce el email del negocio (o el tuyo si lo gestionas tú) y una contraseña fuerte distinta de la anterior. Marca la opción de confirmar el email automáticamente si aparece. Al crearlo, copia su **UUID** (el identificador largo que muestra la lista de usuarios): lo necesitas en el paso siguiente.
5. Da de alta el negocio: vuelve a **SQL Editor** y ejecuta la plantilla que hay al final de `schema.sql`, sustituyendo los valores de ejemplo por los reales y quitando los `--` del principio de cada línea. En esencia es esto (adapta nombre, sector, color, teléfono, WhatsApp y dirección):

```sql
insert into public.negocios (owner_id, slug, nombre, eslogan, sector, color, telefono, whatsapp, direccion)
values ('PEGA-AQUI-EL-UUID-DEL-USUARIO', 'estudio-brisa', 'Estudio Brisa',
        'Peluquería y estética — reserva tu cita en 30 segundos',
        'peluqueria', '#0f766e', '600 123 456', '600 123 456',
        'Calle Mayor 12, La Carlota')
on conflict (slug) do nothing;
```

El `slug` es el identificador corto del negocio en minúsculas y con guiones (por ejemplo `clinica-dental-sonria`): elige uno definitivo, porque lo usarán los enlaces y la configuración. El `sector` debe ser uno de estos: `peluqueria`, `estetica`, `clinica`, `fisio`, `taller`, `gimnasio`, `bar` o `generico`.

6. Añade servicios, profesionales y catálogo con las plantillas siguientes del mismo archivo, una línea por elemento, cambiando los valores. Ejemplo:

```sql
insert into public.servicios (negocio_id, nombre, descripcion, duracion_min, precio, orden)
select id, 'Corte de pelo', 'Lavado, corte y peinado', 30, 14, 1
  from public.negocios where slug = 'estudio-brisa';

insert into public.profesionales (negocio_id, nombre, puesto, color, orden)
select id, 'Lucía Romero', 'Estilista', '#0f766e', 1
  from public.negocios where slug = 'estudio-brisa';

insert into public.catalogo (negocio_id, nombre, descripcion, categoria, precio, orden)
select id, 'Tarjeta regalo 30 €', 'Canjeable en cualquier servicio', 'Packs', 30, 1
  from public.negocios where slug = 'estudio-brisa';
```

7. Comprueba en **Table Editor** que las tablas existen y que el negocio, sus servicios y su equipo aparecen. Si algo falla, revisa que el UUID y el `slug` coinciden exactamente con los del paso 4 y 5.

> **Plan gratuito y pausas.** El plan Free de Supabase puede **pausar el proyecto tras una semana sin uso**; se reactiva desde el panel de Supabase con un clic. Con reservas reales diarias no debería pausarse, pero si un cliente deja de usarlo en vacaciones, avísale de que el primer acceso puede tardar o requerir reactivación. Haz copia de seguridad de vez en cuando exportando las tablas desde **Table Editor**, y valora el plan Pro cuando haya clientes pagando.

## 7. Variables de entorno: conecta la web con Supabase (cuando toque)

Las variables de entorno son la forma de decirle a la web «esta es mi base de datos» sin escribir claves en el código. En un proyecto Vite, las variables que lee el navegador empiezan por `VITE_`.

1. En Supabase, ve a **Project Settings → API** y copia dos datos: la **Project URL** y la clave **`anon` public**.
2. En la raíz del proyecto (junto a `package.json`), crea un archivo llamado `.env` con este contenido, sustituyendo los valores:

```text
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-anon-publica
VITE_BUSINESS_SLUG=estudio-brisa
```

3. Reinicia `npm run dev` para que lea el nuevo `.env` (Vite solo lee las variables al arrancar).
4. Al publicar (pasos 8 y 9), esas mismas tres variables se configuran también en el alojamiento: en GitHub como *secrets/variables* del repositorio si el flujo de despliegue las usa, y en Cloudflare Pages en **Settings → Environment variables**. Después hay que volver a desplegar para que se apliquen.

> **Seguridad: la clave que nunca debe salir.** La clave `anon` es pública por diseño: la seguridad real la ponen las políticas RLS y las funciones de `schema.sql`, que impiden ver datos de otros clientes. En cambio, la clave **`service_role`** da acceso total saltándose la seguridad: **nunca** la pongas en el `.env` de la web, ni en el código, ni en GitHub, ni la compartas con el cliente. Si alguna vez se filtra, regenérala en Supabase de inmediato.
>
> Añade `.env` al archivo `.gitignore` para no subirlo por accidente a GitHub, y no subas tampoco contraseñas de usuarios ni la contraseña de la base de datos. En el repositorio solo debe ir código y, si acaso, un `.env.example` con valores de ejemplo ficticios.

Recuerda: hasta que la capa de datos de Supabase esté programada en el frontend, estas variables quedan preparadas pero la demo seguirá funcionando en local. No prometas al cliente lo contrario.

## 8. Publica la web en GitHub Pages (gratis)

GitHub Pages sirve la carpeta `dist/` de forma gratuita y se actualiza sola cada vez que subes cambios. El despliegue se automatiza con GitHub Actions.

1. Sube tu copia del proyecto a GitHub. Si clonaste `developez-ai/openlocal` y es tu propio repositorio, basta con guardar cambios y subirlos:

```powershell
git add .
git commit -m "Personalización para el negocio"
git push
```

Si vas a publicar la web de un cliente, lo limpio es un repositorio por cliente (por ejemplo `openlocal-estudio-brisa`) para no mezclar negocios. Crea el repositorio vacío en GitHub y sigue las instrucciones que te da la propia página para conectar tu carpeta local.

2. Comprueba que existe el flujo de despliegue en `.github/workflows/deploy-pages.yml`. Si tu copia aún no lo tiene, créalo en VS Code con este contenido:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

3. Sube ese archivo (`git add .`, `git commit`, `git push`).
4. En GitHub, entra en el repositorio → **Settings → Pages** y en **Source** elige **GitHub Actions**. Solo hay que hacerlo una vez.
5. Ve a la pestaña **Actions** y espera a que el flujo termine en verde (un par de minutos). La dirección publicada será del estilo `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.
6. Abre esa dirección en el móvil y prueba la página pública, una reserva de prueba y los enlaces con almohadilla (`#/reservar`, `#/carta`, `#/resenas`). Como la compilación usa rutas relativas, no necesitas configurar nada más para que funcione en una subcarpeta de Pages.

Cada `git push` a la rama `main` republicará la web automáticamente. Si el flujo falla, entra en **Actions**, abre la ejecución en rojo y lee el paso que falló: casi siempre es un error de sintaxis en un archivo que tocaste (una coma o una comilla en `sectors.js`).

## 9. Alternativa: publicar en Cloudflare Pages

Cloudflare Pages también es gratuito, carga muy rápido y conectar un dominio propio es sencillo. Es una buena opción para clientes.

1. Entra en `https://dash.cloudflare.com` → **Workers & Pages → Create → Pages → Connect to Git** y autoriza el acceso a tu GitHub.
2. Elige el repositorio del negocio.
3. Ajustes de compilación: framework **Vite** (si aparece), comando de build `npm run build` y carpeta de salida `dist`.
4. En **Settings → Environment variables** añade `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` y `VITE_BUSINESS_SLUG` (paso 7) y vuelve a desplegar para que se apliquen.
5. Al terminar tendrás una dirección del estilo `https://NOMBRE-DEL-PROYECTO.pages.dev`. Pruébala en el móvil igual que en el paso 8.

La misma receta vale, con otros nombres de menú, para Vercel o Netlify si algún día los prefieres: importar desde GitHub, framework Vite, comando `npm run build`, salida `dist` y las mismas variables de entorno.

## 10. Dominio propio (opcional, recomendado al vender)

Un dominio como `reservas.negociodelcliente.es` o `www.negociodelcliente.es` da mucha más confianza que una dirección `github.io` o `pages.dev`, y es lo que el cliente pondrá en Google Maps e Instagram.

1. El dominio lo compra el negocio (o tú en su nombre, con su autorización y a su nombre): suele costar unos 10-15 €/año. Aclara antes quién lo paga y a nombre de quién queda registrado.
2. En **Cloudflare Pages**: proyecto → **Custom domains → Set up a custom domain**, escribe el dominio y sigue las instrucciones de DNS que te dé (si el dominio ya está en Cloudflare, es casi automático).
3. En **GitHub Pages**: repositorio → **Settings → Pages → Custom domain**, escribe el dominio y crea en el proveedor DNS los registros que GitHub indica; marca **Enforce HTTPS** cuando esté disponible.
4. Espera a que el DNS se propague (de minutos a unas horas) y comprueba que la web carga con candado (HTTPS) en el móvil.
5. Actualiza los QR impresos si cambia la dirección: genéralos de nuevo desde el panel con la URL definitiva antes de imprimir nada para el local.

## 11. Lista de comprobación final antes de entregar

No entregues sin pasar esta lista en el móvil, con la dirección definitiva (no `localhost`):

- [ ] La página pública muestra nombre, eslogan, sector, color, teléfono, WhatsApp, dirección y horario correctos del negocio, sin ningún dato ficticio de la demo.
- [ ] Los servicios, duraciones y precios son los reales; el equipo es el real; la carta/catálogo está actualizada.
- [ ] Una reserva de prueba completa funciona: huecos reales, confirmación clara y botón de aviso por WhatsApp con el texto correcto.
- [ ] «Mis citas» encuentra la reserva por teléfono y la cancelación libera el hueco.
- [ ] El panel entra (PIN en demo; email/contraseña cuando Supabase esté conectado), el resumen y la agenda reflejan la reserva de prueba, y cambiar un estado, un servicio y un bloqueo persiste tras recargar.
- [ ] Los QR de reservas, carta y reseñas apuntan a la dirección definitiva, se descargan en SVG y al escanearlos con el móvil abren la pantalla correcta.
- [ ] Las plantillas de WhatsApp suenan al negocio (tono, nombre, sin variables sin sustituir) y el número de WhatsApp es el correcto.
- [ ] En ventana privada/incógnito no se ve ningún dato de otros clientes.
- [ ] Has explicado al negocio qué es demo y qué será producción, sin prometer recordatorios automáticos ni pagos (aún no implementados).
- [ ] Queda anotado quién es dueño de qué: repositorio, proyecto Supabase, dominio y cuentas, con contraseñas guardadas en un gestor, nunca en el código.
- [ ] Si hay base de datos real: copia de seguridad exportada y aviso sobre la posible pausa del plan gratuito tras una semana sin uso.

## 12. Problemas frecuentes y cómo salir de ellos

### 12.1. PowerShell bloquea `npm` («la ejecución de scripts está deshabilitada»)

Es la política de ejecución de PowerShell, muy común en Windows recién instalados. Solución para tu usuario (no necesitas ser administrador):

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

Confirma con `S` si te lo pregunta, cierra PowerShell, vuelve a abrirlo y repite `npm --version`. `RemoteSigned` permite ejecutar scripts locales como los de npm y sigue exigiendo firma para scripts descargados de internet: es el ajuste habitual de desarrollo en Windows.

### 12.2. «El puerto 5173 está ocupado»

Otro programa (o un `npm run dev` anterior que quedó abierto) está usando ese puerto. Opciones: cierra la otra terminal con `Ctrl + C`, o arranca en otro puerto:

```powershell
npm run dev -- --port 5174
```

y abre `http://localhost:5174`.

### 12.3. Pantalla en blanco al publicar

Suele ser una ruta base incorrecta o un error de JavaScript. Comprueba en este orden:

1. Abre las herramientas del navegador (`F12`) → pestaña **Consola**: el error en rojo te dice el archivo y la línea.
2. Revisa que `vite.config.js` mantiene `base: './'` (rutas relativas). Si alguien lo cambió a una ruta absoluta que no coincide con la subcarpeta de GitHub Pages, los archivos no cargan y la página queda en blanco.
3. Si acabas de editar `src/config/sectors.js`, busca comas o comillas olvidadas: un solo error de sintaxis deja la app sin arrancar. En local, `npm run build` te lo dirá antes de publicar.

### 12.4. No veo mis cambios de personalización

La demo guarda datos en el navegador y puede estar enseñándote la versión antigua. Pulsa «Restablecer demo» en el pie de página. Si sigue igual, recarga forzando con `Ctrl + F5` o prueba en una ventana privada.

### 12.5. Supabase no responde o el proyecto está «pausado»

El plan gratuito pausa proyectos tras una semana sin uso. Entra en `https://supabase.com`, abre el proyecto y pulsa el botón de reactivar/restaurar; tarda unos minutos. Si el error es de claves, revisa en **Project Settings → API** que la URL y la clave `anon` del `.env` (y del alojamiento) son las de ese proyecto, y recuerda reiniciar `npm run dev` tras tocar el `.env`.

### 12.6. He olvidado el PIN de la demo o no entra

El PIN de demostración es `1234` y está definido en `src/components/Admin.jsx` (`DEMO_ADMIN_PIN`). Si lo cambiaste y no lo recuerdas, búscalo ahí. Recuerda que no es una medida de seguridad: no lo presentes al cliente como «la contraseña del panel» definitiva.

### 12.7. `npm install` falla o se queda colgado

Comprueba tu conexión, borra la carpeta `node_modules` y el archivo `package-lock.json` solo si estás seguro de querer reinstalar desde cero, y repite `npm install`. Si el error menciona permisos o rutas muy largas, mueve el proyecto a una ruta corta como `C:\proyectos\openlocal`.

### 12.8. Los QR abren una dirección antigua o de `localhost`

Los QR se generan con la dirección desde la que abres el panel. Genera e imprime los QR definitivos abriendo el panel desde la URL pública final (con dominio si lo hay), nunca desde `localhost`.


---

# Parte 2 — Cómo enseñarlo al cliente y cerrar la venta

## 13. Antes de la visita: preparación de 15 minutos

1. **Personaliza la demo con su negocio** (paso 4): nombre, sector, color parecido al de su local, tres o cuatro servicios reales con precios que puedas ver en su escaparate o redes, y su horario si lo conoces. Ver «su» negocio en pantalla vale más que cualquier explicación.
2. **Lleva la demo en tu móvil** ya abierta (la demo en vivo o tu despliegue personalizado) y comprueba que tienes datos o wifi: no dependas del wifi del local.
3. **Prepara los QR de ejemplo** en la galería del móvil o impresos en una hoja: reservas para el escaparate, reseñas para el mostrador y, si es un bar, carta para la mesa.
4. **Elige el momento**: entra cuando no haya cola ni esté atendiendo a un cliente. Si está ocupado, pide dos minutos para otro momento concreto: «¿Te viene mejor a las cinco, que está más tranquilo?».
5. **Ten claros tus precios y tu límite** (apartado 17) antes de entrar. Negociar sin saber tu suelo es perder dinero y credibilidad.

## 14. Guion de demostración de 10 minutos en el móvil

Enseña siempre en el móvil, en vertical, y deja que el cliente toque la pantalla: quien toca, compra. Sigue este orden, que va de lo que ve su cliente a lo que gana él.

### Minuto 0-1 · Apertura con su problema, no con tu producto

Frase de arranque, adaptada a lo que observes:

> «Hola, soy Antonio, de aquí de La Carlota. He visto que tomáis las citas por teléfono. Te enseño en dos minutos cómo tus clientes podrían reservar desde el móvil sin llamarte, y tú ves la agenda ordenada. Si no te encaja, sin compromiso.»

Si acepta, saca el móvil. Si dice que ahora no puede, acuerda día y hora concretos y vete: insistir quema el contacto.

### Minuto 1-3 · Su página pública

Abre la mini-web con su nombre y su color.

> «Esto es lo que vería tu cliente al tocar el enlace de tu Instagram, de Google Maps o al escanear el QR del escaparate: tus servicios con precios, tu horario, tu equipo y tres botones grandes: llamar, WhatsApp y reservar. Sin descargar ninguna aplicación.»

Deja que haga scroll él. Señala la valoración y las reseñas: «Y aquí se ven las reseñas de tus clientes, que es lo que mira la gente antes de entrar en un sitio nuevo».

### Minuto 3-5 · Una reserva en 30 segundos

Haz la reserva delante de él, cronometrando con naturalidad:

1. Servicio → profesional o «cualquiera» → día → hora libre → nombre y teléfono → confirmar.
2. Subraya lo importante: «Fíjate: solo aparecen las horas libres de verdad. Si estás ocupado, con un descanso o es domingo, ese hueco ni sale. Y puede reservar un domingo por la noche para el lunes, sin llamarte en tu día libre».
3. Muestra la confirmación y el botón de aviso por WhatsApp: «Y te llega el aviso a tu WhatsApp de siempre, con el mensaje ya escrito».

Frase clave: **«Cada cita que entra fuera de horario o sin interrumpirte mientras trabajas ya paga la cuota.»**

### Minuto 5-7 · El panel: agenda y estadísticas

Entra en el panel (PIN de demo) y ve directo a lo que le importa:

1. **Resumen**: «Aquí ves de un vistazo las citas de la semana, la ocupación, lo que esperas ingresar y cuántas están pendientes de confirmar».
2. **Agenda**: confirma la cita que acabas de crear con un toque y márcala completada. «Pendiente, confirmada, completada o cancelada: todo con un toque, sin libreta ni mensajes perdidos en el WhatsApp».
3. **Bloqueos**: «¿Vacaciones o una mañana de formación? Bloqueas esos huecos y nadie puede reservar ahí».
4. **Clientes (CRM)**: abre la ficha del cliente de prueba. «Cada cliente tiene su ficha: cuándo vino, qué se hizo, cuánto gastó y tus notas. Para acordarte de quién es quién sin buscar en chats».

### Minuto 7-9 · QR de reseñas y carta, y WhatsApp

1. **QR de reseñas**: «Este QR va en el mostrador o en el ticket. Al terminar, el cliente lo escanea y deja su reseña en 20 segundos; si quieres, enlaza también a tus reseñas de Google. Tú moderas desde el panel: ocultas solo spam o insultos».
2. **Carta/catálogo QR** (bares y tiendas): «Y este va en las mesas: tu carta con precios, siempre actualizada. Cambias un precio en el panel y se actualiza al instante, sin reimprimir cartas».
3. **WhatsApp**: enseña una plantilla. «Confirmar, recordar o pedir una reseña: el mensaje sale ya escrito con el nombre y la hora; tú solo revisas y pulsas enviar. Sin pagar por cada mensaje y con tu número de siempre».

### Minuto 9-10 · Cierre con precio y siguiente paso

No termines con «ya me dirás». Termina con propuesta concreta (apartados 17 y 19):

> «Te lo dejo montado con tus servicios, tu equipo y tu horario, te enseño a usarlo en media hora y te imprimo los QR para el escaparate y el mostrador. La puesta en marcha son X € y luego Y € al mes, sin permanencia: si un mes no te compensa, lo paras. ¿Te encaja que lo dejemos funcionando esta semana?»

Y calla. El silencio después de la pregunta de cierre lo tiene que romper el cliente.

## 15. Frases clave que funcionan (y por qué)

- **«Reserva en 30 segundos, sin llamar y sin descargar nada.»** El beneficio en una frase, medido en tiempo.
- **«Solo aparecen las horas libres de verdad.»** Responde al miedo número uno: que se dupliquen citas.
- **«Tu agenda ordenada en el móvil, sin libreta.»** Habla su idioma, no el de la informática.
- **«El aviso te llega a tu WhatsApp de siempre.»** No le pides cambiar de herramienta.
- **«Sin permanencia: si no te compensa, lo paras.»** Quita el riesgo de probar.
- **«Es tuyo: tu enlace, tus clientes y tus reseñas no quedan secuestrados en una plataforma.»** OpenLocal es abierto y autoalojable; frente a plataformas cerradas con comisiones, es un argumento real.
- **«Te lo dejo funcionando y te enseño en media hora.»** Vendes resultado y acompañamiento, no «una web».

Evita la jerga: nada de «backend», «hosting», «SEO» o «conversión» en la visita. Si pregunta por algo técnico, respóndelo en una frase y vuelve a su beneficio.

## 16. Preguntas de descubrimiento (antes de dar precio)

Haz tres o cuatro, escucha más de lo que hablas y anota las respuestas: son tu argumentario y tu hoja de personalización.

1. «¿Cómo tomáis ahora las citas: teléfono, WhatsApp, libreta?» (Detecta el dolor actual.)
2. «¿Cuántas llamadas recibís al día solo para pedir o cambiar hora? ¿Y fuera de horario?» (Cuantifica el tiempo que pierde.)
3. «¿Os pasa que alguien no se presenta y el hueco se queda vacío?» (Abre la puerta a confirmaciones y cancelación a tiempo que libera huecos vendibles.)
4. «¿Dónde os encuentra la gente nueva: Google, Instagram, boca a boca?» (Sitúa dónde irá su enlace.)
5. «¿Tenéis reseñas en Google? ¿Pedís reseña a los clientes contentos?» (Prepara el QR de reseñas.)
6. «¿Quién llevaría la agenda en el día a día?» (Identifica a quien hay que formar; a veces no es el dueño.)
7. «Si esto te quitara las llamadas de citas, ¿qué harías con ese tiempo?» (Que el beneficio lo diga él.)

## 17. Precios de catálogo y cómo presentarlos

Presenta siempre **puesta en marcha + cuota**, con lo que incluye cada cosa, y recalca «sin permanencia». No des el precio pelado sin el valor: primero qué se lleva, después cuánto.

| Servicio | Precio orientativo | Qué incluye |
|---|---|---|
| Web sencilla | 149 € (lanzamiento 99 €) | Página del negocio con servicios, horario, contacto y WhatsApp |
| Pack presencia | 249 € | Web + ficha/enlaces preparados para Google e Instagram + QR para el local |
| Reservas / OpenLocal | 199-299 € puesta en marcha + 29-49 €/mes | Personalización completa, servicios/equipo/horario, QR impresos, formación de 30 minutos, alojamiento, soporte y pequeñas mejoras |
| Mantenimiento | 15-25 €/mes | Actualizaciones de precios/horarios, soporte y revisión periódica |
| WhatsApp Business | 79 € | Configuración del perfil de empresa, catálogo y mensajes de bienvenida/ausencia |
| Carta QR | 99 € | Carta digital con categorías y precios + QR para mesas/mostrador |

Cómo presentarlo en la visita:

1. **Ancla con el coste de no tenerlo**: «Una sola cita que hoy pierdes porque el teléfono estaba ocupado ya vale más que la cuota del mes».
2. **Da dos opciones como mucho** (por ejemplo, solo web sencilla o web con reservas): elegir entre dos es fácil; entre seis, se aplaza.
3. **Separa puesta en marcha y cuota**: la puesta en marcha es tu trabajo de personalizar y formar; la cuota es alojamiento, soporte y mejoras. Si pide bajar, baja alcance (menos servicios cargados, sin QR impresos), no tu precio por el mismo trabajo.
4. **Sin permanencia, por escrito**: poder parar cuando quiera es tu mejor argumento de confianza. Déjalo claro desde el principio.

> **Antes de cobrar un solo euro.** No factures ni cobres hasta estar dado de alta como autónomo y haber comprobado la compatibilidad con tu subsidio/prestación. Mientras tanto, puedes enseñar demos, preparar propuestas y acordar intenciones, pero el cobro espera a tener el alta y la compatibilidad confirmadas. Es un trámite previo, no un detalle: cobrar sin alta puede costarte la prestación y una sanción.

## 18. Objeciones frecuentes y cómo responderlas

Escucha la objeción entera sin interrumpir, reconoce la parte razonable y responde con una frase y una pregunta. No discutas: redirige.

### «Es caro / ahora no puedo»

> «Lo entiendo. Por eso es sin permanencia: la puesta en marcha son X € una sola vez y la cuota Y € al mes. Si en dos meses no te ha entrado ni una cita por aquí, lo paras y no has perdido más que eso. ¿Cuántas citas al mes necesitarías para que te saliera a cuenta: una, dos?»

Si de verdad no puede, ofrece la opción menor (web sencilla de lanzamiento o carta QR) como primer paso, sin regalar el trabajo grande.

### «Ya tengo Facebook / Instagram»

> «Perfecto, y esto no lo sustituye: lo complementa. Instagram te da visibilidad, pero no te ordena la agenda ni evita que te llamen a deshora. El enlace de reservas va en tu biografía y en tus historias: la gente te descubre en Instagram y reserva sin salir del móvil. ¿Quieres que te lo enseñe puesto en tu perfil?»

### «No tengo tiempo de aprender cosas nuevas»

> «Justo para eso es: te lo dejo montado yo, con tus servicios y tu horario, y te enseño en media hora lo único que usarás a diario: confirmar citas y bloquear tus vacaciones. El resto funciona solo. Y si un día te atascas, me escribes y lo resolvemos.»

### «Mi sobrino / un conocido me lo hace gratis»

> «Si te lo hace y te lo mantiene, adelante, de verdad. Lo que yo te ofrezco no es solo montarlo: es que funcione con tus huecos reales, que los QR estén impresos en tu local y que haya alguien a quien llamar si algo falla un lunes por la mañana. Si tu sobrino tarda o lo deja a medias, me llamas y lo retomamos donde esté.»

No desprecies al sobrino: deja la puerta abierta con elegancia. Muchas ventas llegan en la segunda visita.

### «Déjame pensarlo»

> «Claro, piénsalo. Para que lo pienses con todo claro: te dejo el enlace de tu demo para que lo pruebes con calma y te escribo el jueves para resolver dudas, ¿te viene bien por la mañana o por la tarde?»

«Pensarlo» sin fecha es un no disfrazado. Deja demo, fecha y hora de seguimiento concretas, y cumple ese seguimiento sin agobiar: un mensaje breve el día acordado.

### «¿Y si mis clientes no saben usarlo?»

> «Está pensado para eso: sin registrarse, sin descargar nada, tres toques y nombre y teléfono. Quien prefiere llamar, seguirá llamando; esto recoge a los que reservan a deshora o no quieren esperar al teléfono. Lo probamos con dos o tres clientes de confianza la primera semana y vemos.»

## 19. Qué no prometer nunca

Tu credibilidad es tu activo. No prometas, aunque te lo pidan o creas que «ya saldrá»:

- **Posicionamiento en Google** («saldrás el primero»): nadie puede garantizarlo. Puedes decir que tendrá su enlace listo para su ficha de Google y sus redes, nada más.
- **Clientes o ingresos garantizados**: OpenLocal ordena y facilita reservas; no crea demanda por sí solo. Nada de «vas a llenar la agenda».
- **Recordatorios automáticos** por WhatsApp o email: aún no están implementados. Hoy los mensajes se envían a mano con plantillas (un toque, pero los envía el negocio). No lo vendas como automático.
- **Pagos o señal** (Stripe/Bizum) para reducir no presentados: aún no implementado. Está en la hoja de ruta, no en el producto.
- **Reservas reales multi-dispositivo «ya funcionando»** mientras la conexión del frontend con Supabase no esté terminada y probada: vende la puesta en marcha y el piloto con el estado real explicado.
- **Plazos imposibles o soporte 24/7**: promete lo que puedas cumplir estudiando DAW (por ejemplo, respuesta en el día laborable) y cúmplelo.

Si algo no está, dilo así: «Eso aún no lo hace; está previsto y, cuando esté, te lo activo. Lo que sí hace hoy es…». La honestidad técnica, dicha en lenguaje llano, vende más que el humo.

## 20. Cierre: el siguiente paso concreto

Toda visita termina con un siguiente paso con fecha, salga sí o salga «lo pienso»:

1. **Si dice sí**: acuerda en el momento qué necesitas de él (lista de servicios y precios, equipo, horario, fotos si las hay, número de WhatsApp), la fecha de puesta en marcha y la sesión de formación de 30 minutos. Recuerda la regla de cobro: nada de facturar hasta el alta de autónomo y la compatibilidad con el subsidio comprobadas; si aún no estás dado de alta, deja el acuerdo como intención con fecha y sé transparente con el motivo y el plazo.
2. **Si dice «lo pienso»**: déjale el enlace de su demo personalizada, acuerda día y hora para resolver dudas y mándale ese mismo día un WhatsApp breve de agradecimiento con el enlace. Sin presión, con fecha.
3. **Si dice no**: agradece el tiempo, deja tu contacto y una frase de puerta abierta («si un día las llamadas te saturan, me escribes y lo montamos en una semana»). Anota el motivo del no: es información para la próxima visita.
4. **Al salir, anota**: negocio, persona, qué le dolía, qué objeción puso, qué precio le diste y el siguiente paso con fecha. Cinco minutos de notas valen más que una hora de memoria.

### Resumen de bolsillo

- Enseña en su móvil o en el tuyo, en este orden: página pública → reserva en 30 segundos → panel y estadísticas → QR de reseñas/carta → WhatsApp.
- Habla de su tiempo y sus huecos, no de tecnología.
- Precio con valor delante, dos opciones como mucho, sin permanencia.
- Nada de prometer Google, clientes, recordatorios automáticos ni pagos.
- Sin alta de autónomo y compatibilidad del subsidio, no se factura.
- Toda visita termina con fecha: puesta en marcha, seguimiento o puerta abierta.

---

*Guía elaborada para Antonio a partir del repositorio OpenLocal (`~/workspace/openlocal/README.md`) y de la documentación de su proyecto hermano ReservaLocal. OpenLocal es software libre con licencia MIT: puedes usarlo, adaptarlo y vender despliegues manteniendo el aviso de copyright.*
