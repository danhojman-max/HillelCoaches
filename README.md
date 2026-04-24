# Hillel Coaches — Landing + formulario (Google Forms “encubierto”)

Este proyecto es una landing estática con un formulario con estética propia. El envío se guarda en Google Sheets usando Google Forms “por detrás”.

## Archivos
- `index.html`: landing + formulario
- `styles.css`: estilos
- `main.js`: validación + submit hacia Google Forms (vía `formResponse`)

## Vista local (rápido)
- Abrí `index.html` en el navegador.
- El submit va a mostrar un error hasta que configures Google Forms en `main.js`.

## Conectar a Google Forms (paso a paso)

### 1) Crear el Google Form espejo
Creá un Google Form con estas preguntas (idealmente en este orden):
1. Nombre y apellido (Respuesta corta)
2. Edad (Respuesta corta)
3. Describite — ¿Quién sos? (Párrafo)
4. Experiencia laboral (Párrafo)
5. ¿En qué estás trabajando ahora? (Párrafo)
6. ¿Qué es lo que estás buscando? (Opción múltiple)
   - Orientación general
   - Tengo una idea de negocio
   - Ya arranqué mi negocio y quiero escalar
7. ¿En qué industria estás trabajando? (Respuesta corta)
8. Si tenés un negocio o una idea, ¿cuál es? (Párrafo)
9. Alguna otra información que te gustaría agregar (Párrafo)
10. Consentimiento (Casilla de verificación / Sí-No) — opcional, pero recomendado

En “Respuestas”, creá la hoja de cálculo (Google Sheets) para centralizar respuestas.

### 2) Obtener `formResponseUrl`
1. En el Form, tocá “Enviar” → link → copiá el link público.
2. Abrilo en una pestaña.
3. En esa URL, identificá el `FORM_ID` del formato `.../forms/d/e/<FORM_ID>/viewform`.
4. Tu endpoint es:

`https://docs.google.com/forms/d/e/<FORM_ID>/formResponse`

Pegalo en `main.js` en `GOOGLE_FORMS_CONFIG.formResponseUrl`.

### 3) Obtener los `entry.<id>` de cada pregunta
En el formulario público (viewform):
- Abrí DevTools → Elements (Inspector)
- Buscá `entry.` en el HTML
- Vas a ver `name="entry.123456789"` asociados a inputs/textarea/select

Método rápido (consola):

```js
[...document.querySelectorAll('[name^="entry."]')].map(n => n.getAttribute('name'))
```

Ahora mapeá cada `entry.<id>` al campo correspondiente y pegalo en `main.js` acá:

```js
const GOOGLE_FORMS_CONFIG = {
  formResponseUrl: "https://docs.google.com/forms/d/e/<FORM_ID>/formResponse",
  entries: {
    fullName: "entry.XXXXXXXXX",
    age: "entry.XXXXXXXXX",
    bio: "entry.XXXXXXXXX",
    experience: "entry.XXXXXXXXX",
    currentWork: "entry.XXXXXXXXX",
    lookingFor: "entry.XXXXXXXXX",
    industry: "entry.XXXXXXXXX",
    businessIdea: "entry.XXXXXXXXX",
    extra: "entry.XXXXXXXXX",
    consent: "entry.XXXXXXXXX",
  },
};
```

### 4) Probar end-to-end
1. Abrí la landing.
2. Completá el formulario y enviá.
3. Revisá la Google Sheet: debería aparecer una fila nueva.

Nota: el envío se hace con `fetch(..., { mode: "no-cors" })`, por lo que el navegador no permite confirmar el status. El éxito se muestra si el request se dispara sin error local.

## Deploy en Vercel + dominio `www.hillelcoaches.org.ar`

### Deploy
1. Subí esta carpeta a un repo (GitHub).
2. En Vercel: “New Project” → importá el repo.
3. Framework preset: “Other”.
4. Output: estático (Vercel lo detecta por `index.html`).

### DNS
En el proveedor DNS del dominio:
- `www` → CNAME al target que te muestre Vercel al agregar el dominio (por ej. `cname.vercel-dns.com`)
- (Opcional) dominio raíz `hillelcoaches.org.ar` → redirect a `www.hillelcoaches.org.ar` (se configura en Vercel o con un record/redirect en el proveedor).

