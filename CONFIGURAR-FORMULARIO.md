# Configurar el formulario en Vercel

El sitio usa una Vercel Function en `/api/contact` y Resend para entregar
los mensajes en `videlahumanskills@gmail.com`.

## 1. Crear la cuenta y la API key

1. Crea una cuenta en https://resend.com usando
   `videlahumanskills@gmail.com`.
2. En Resend, entra a **API Keys** y crea una clave con permiso para enviar.
3. Guarda la clave: se muestra una sola vez.

## 2. Configurar Vercel

1. Sube a Vercel el contenido completo de esta carpeta `outputs`.
2. Abre el proyecto en Vercel.
3. Entra a **Settings > Environment Variables**.
4. Crea la variable:

   - Nombre: `RESEND_API_KEY`
   - Valor: la clave creada en Resend
   - Entorno: `Production` (y `Preview` si deseas probar previews)

5. Vuelve a desplegar el proyecto para aplicar la variable.

## 3. Remitente del correo

Por defecto se usa `Videla Human Skills <onboarding@resend.dev>`.
Esta opción sirve para comenzar, siempre que el Gmail de destino sea el
correo de la cuenta de Resend.

Cuando tengas un dominio propio:

1. Verifica el dominio en Resend.
2. Agrega en Vercel otra variable:

   - Nombre: `EMAIL_FROM`
   - Valor: `Videla Human Skills <contacto@tudominio.cl>`

3. Vuelve a desplegar.

## Comprobación

Abre el sitio publicado, completa el formulario y revisa:

- La bandeja de entrada de `videlahumanskills@gmail.com`.
- La carpeta Spam.
- En Resend: **Emails**.
- En Vercel: **Logs** de la función `/api/contact`.
