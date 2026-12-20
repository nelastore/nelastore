/* =========================================================
   NELA · CONFIGURACIÓN DE LA TIENDA
   Todo lo que cambia a menudo vive aquí: número de WhatsApp,
   envíos, formas de pago y datos de contacto.
   Las líneas marcadas con  ✏️ EDITAR  son las que debes revisar.
   ========================================================= */
window.NELA_CONFIG = {
  marca: "Nela",
  lema: "Hecho con amor de peludo",

  // Número de WhatsApp en formato internacional, solo dígitos
  whatsapp: "573142559814",
  whatsappVisible: "+57 314 255 9814",

  // ✏️ EDITAR: deja "" para ocultar el enlace
  instagram: "",          // ej: "https://instagram.com/nela.mascotas"
  correo: "",             // ej: "hola@nela.co"

  ciudadBase: "Cali",

  envio: {
    // ✏️ EDITAR: valor fijo del domicilio dentro de Cali (en pesos)
    tarifaCali: 8000,
    // ✏️ EDITAR: envío gratis en Cali desde este subtotal. Pon 0 para desactivar.
    gratisCaliDesde: 0,
    // Fuera de Cali el envío se cotiza por WhatsApp con la transportadora
    textoNacional: "Por cotizar (transportadora)",
    tiempoCali: "1 a 2 días hábiles",
    tiempoNacional: "2 a 5 días hábiles según destino"
  },

  pagos: {
    transferencia: {
      activo: true,
      titulo: "Transferencia",
      detalle: "Nequi, Daviplata o Bancolombia",
      /* ✏️ EDITAR: agrega tus cuentas para que salgan en el comprobante.
         Si lo dejas vacío, el cliente verá: "te enviamos los datos de pago por WhatsApp".
         Ejemplo:
         cuentas: [
           { banco: "Nequi", numero: "300 000 0000", titular: "Nombre Apellido" },
           { banco: "Bancolombia ahorros", numero: "000-000000-00", titular: "Nombre Apellido" }
         ]
      */
      cuentas: []
    },
    contraentrega: {
      activo: true,
      titulo: "Contraentrega",
      detalle: "Pagas al recibir · solo en Cali"
    }
  },

  // ✏️ EDITAR si cambia: horario de respuesta por WhatsApp
  horario: "Lunes a sábado, 8:00 a.m. – 7:00 p.m."
};
