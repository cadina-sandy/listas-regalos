# Lista de deseo

Aplicación mobile-first de listas de deseos para cumpleaños, con estilo Memphis. Prototipo local sin dependencias ni despliegue.

## Abrir

Desde esta carpeta, ejecutar `npm start` y abrir http://127.0.0.1:5173.
Requiere Python 3 para servir archivos y Node.js para las verificaciones. No requiere instalación de paquetes.

## Flujo

- Landing, recuperación de cumpleaños guardados y papelera con confirmación para eliminar listas locales.
- Personalización de portada con 12 paletas y 5 temas originales; se guardan y viajan en el enlace de invitado.
- Creación y edición: nombre, edad opcional, próxima fecha, solo lista o invitación con hora/lugar obligatorios, foto opcional y vista previa.
- Regalos: crear, editar, eliminar con confirmación, enlace opcional, tienda, foto manual, favorito y nota.
- Vista de invitado, copiar enlace y compartir con el sistema cuando está disponible.
- Simulación de reservar/cancelar regalos; identidad de invitado por sesión de pestaña.

## Límites de la demo

No hay backend, cuentas, autenticación ni reservas reales multiusuario. Cumpleaños y fotos se guardan en localStorage, con los límites del navegador; borrar sus datos elimina las listas. Las fotos se comprimen a JPEG de hasta 900 px para reducir uso de espacio.

El enlace contiene una copia de los datos de texto en su fragmento, sin fotos. Cualquier persona con el enlace puede leerlos; no incluir datos sensibles. La codificación no es cifrado. Los cambios posteriores requieren un nuevo enlace. Las reservas se guardan por lista únicamente en el navegador actual; distintos dispositivos pueden reservar el mismo regalo. El control local de reservas tampoco proporciona transacciones atómicas ni garantías entre pestañas.

Un enlace localhost solo abre en el computador que sirve la web. Para compartir fuera de ese equipo se requiere hosting; esta versión no se publicó. Listas grandes generan enlaces largos que algunos servicios podrían truncar. No se extraen fotos ni datos de tiendas automáticamente.

Para una versión real se necesita backend con permisos distintos para propietario/invitados, imágenes en almacenamiento de archivos, identificadores de enlace opacos y reserva atómica en base de datos.

## Estilos y verificaciones

Todos los estilos están centralizados en `styles.css`; la paleta y medidas principales usan variables al inicio. La lógica independiente está en `model.js`, la interfaz en `app.js`.

`npm run check` verifica la sintaxis. `npm test` prueba validaciones, enlaces seguros, copia compartida con Unicode, omisión de fotos, conservación de paletas y temas, y conflictos de reserva local.

La referencia visual se estudió mediante las diez capturas de la conversación original. No se reutilizó marca ni material gráfico. La URL de referencia no pudo abrirse desde la herramienta de consulta web.

## Comprobación manual realizada

Se verificó en navegador: landing, creación con invitación y campos condicionales, regalo con enlace/favorito/nota, edición del regalo, persistencia tras recargar, apertura del enlace de invitado, reserva y cancelación demo, cambio de paletas y temas, y confirmación/cancelación del borrado de listas. Se comprobó ausencia de desbordamiento horizontal a 390 px.

El borrado de listas se verificó además con datos simulados, incluyendo conservación de otras listas y fallo del almacenamiento. La carga de fotos y la eliminación de regalos no se probaron manualmente.

Los cumpleaños creados al probar la aplicación se guardan solo en el navegador, no forman parte del repositorio.
