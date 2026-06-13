const EMAIL_TO = "videlahumanskills@gmail.com";
const ALLOWED_SERVICES = new Set([
  "Web & aplicaciones",
  "Software a medida",
  "Ciberseguridad",
  "Soporte tecnológico",
]);

const json = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });

const cleanText = (value, maxLength) =>
  String(value ?? "")
    .replace(/\0/g, "")
    .trim()
    .slice(0, maxLength);

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return entities[character];
  });

const isEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;

export default {
  async fetch(request) {
    if (request.method !== "POST") {
      return json({ ok: false, message: "Método no permitido." }, 405);
    }

    if (!process.env.RESEND_API_KEY) {
      console.error("RESEND_API_KEY is not configured.");
      return json(
        { ok: false, message: "El servicio de correo aún no está configurado." },
        503,
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return json({ ok: false, message: "La solicitud no es válida." }, 400);
    }

    const nombre = cleanText(body.nombre, 120);
    const email = cleanText(body.email, 254).toLowerCase();
    const servicio = cleanText(body.servicio, 80);
    const mensaje = cleanText(body.mensaje, 4000);
    const website = cleanText(body.website, 200);

    // Los usuarios reales no ven este campo. Si viene lleno, probablemente es spam.
    if (website) {
      return json({ ok: true, message: "Mensaje enviado correctamente." });
    }

    if (
      nombre.length < 2 ||
      !isEmail(email) ||
      !ALLOWED_SERVICES.has(servicio) ||
      mensaje.length < 10
    ) {
      return json(
        { ok: false, message: "Revisa los datos e intenta nuevamente." },
        400,
      );
    }

    const safeNombre = escapeHtml(nombre);
    const safeEmail = escapeHtml(email);
    const safeServicio = escapeHtml(servicio);
    const safeMensaje = escapeHtml(mensaje).replace(/\r?\n/g, "<br>");
    const from =
      process.env.EMAIL_FROM ||
      "Videla Human Skills <onboarding@resend.dev>";

    try {
      const resendResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [EMAIL_TO],
          reply_to: email,
          subject: `Nuevo contacto web: ${servicio}`,
          text: [
            "Nuevo mensaje desde Videla Human Skills",
            "",
            `Nombre: ${nombre}`,
            `Email: ${email}`,
            `Servicio: ${servicio}`,
            "",
            "Mensaje:",
            mensaje,
          ].join("\n"),
          html: `
            <div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#101820">
              <h1 style="font-size:24px">Nuevo contacto desde la web</h1>
              <table style="width:100%;border-collapse:collapse">
                <tr><td style="padding:10px 0;color:#60717d">Nombre</td><td>${safeNombre}</td></tr>
                <tr><td style="padding:10px 0;color:#60717d">Email</td><td>${safeEmail}</td></tr>
                <tr><td style="padding:10px 0;color:#60717d">Servicio</td><td>${safeServicio}</td></tr>
              </table>
              <div style="margin-top:24px;padding:20px;background:#f2f6f8;border-left:4px solid #18c8f4">
                ${safeMensaje}
              </div>
            </div>
          `,
        }),
      });

      const resendData = await resendResponse.json();

      if (!resendResponse.ok) {
        console.error("Resend error:", resendData);
        return json(
          { ok: false, message: "No pudimos enviar el mensaje. Intenta más tarde." },
          502,
        );
      }

      return json({ ok: true, message: "Mensaje enviado correctamente." });
    } catch (error) {
      console.error("Contact function error:", error);
      return json(
        { ok: false, message: "No pudimos enviar el mensaje. Intenta más tarde." },
        500,
      );
    }
  },
};
