# Lista de deseo

Aplicación mobile-first de cumpleaños con diseño Memphis. Next.js, Neon Postgres y Neon Managed Auth. Cuenta privada, regalos con fotos, invitaciones opcionales, enlaces revocables y reservas compartidas.

## Desarrollo

1. `npm ci`
2. Copiar `.env.example` a `.env.local` y completar **solo con las credenciales de una rama de desarrollo**. No subir secretos a Git.
3. `npm run db:migrate`
4. `npm run dev` y abrir `http://localhost:3000`.

Las variables `DATABASE_URL` y `DATABASE_URL_UNPOOLED` son de la misma rama; usar conexión directa para migraciones. `NEON_AUTH_BASE_URL` debe corresponder a esa rama. `NEON_AUTH_COOKIE_SECRET` debe ser aleatorio, de al menos 32 caracteres. `APP_ORIGIN` es el origen exacto permitido para escrituras; en Vercel puede omitirse para usar el origen de la petición. Añadir los dominios usados a los orígenes permitidos de Neon Auth.

## Privacidad y reservas

- Toda lectura y escritura privada comprueba la sesión con Neon y el dueño de la lista en el servidor. La sesión se vuelve a validar sin usar su caché para que cerrar/revocar sesiones tenga efecto inmediato.
- Las listas son privadas al crearlas. Compartir requiere activar un token aleatorio de 256 bits. El enlace da acceso de lectura a quien lo reciba, incluidos nombre, fecha, fotos y lugar de la invitación. No es una lista restringida por email.
- Los invitados necesitan cuenta para reservar. Solo quien reservó puede cancelar. Una clave única y transacciones con bloqueo de la lista evitan reservas simultáneas duplicadas, incluso durante edición/eliminación de regalos.
- Las reservas se actualizan en la vista de invitado cada 15 segundos y al recuperar el foco. Una reserva siempre vuelve a comprobar la disponibilidad en el servidor.
- Las ediciones usan versiones para evitar sobrescribir cambios desde otra pestaña. Un conflicto conserva el formulario y avisa al usuario.
- Borrar una lista elimina sus regalos y reservas. Desactivar el enlace revoca el acceso; al reactivarlo se genera otro token. No puede retirar copias o capturas hechas anteriormente.
- Datos en un esquema privado `wishlist`, sin permisos públicos y con RLS activado. Solo el servidor usa la credencial de propietario; nunca el navegador. No se usa la Data API.
- Las fotos se reducen a JPEG y se guardan con la lista. Límite: 250 KB por imagen, 3 MB por lista, 100 regalos y 20 listas por cuenta. Adecuado para esta primera versión; para mucho volumen conviene almacenamiento privado de objetos.
- Cookies de sesión, consultas parametrizadas, validación de payload/fotos/enlaces, control de origen en escrituras y respuestas privadas sin caché.

## Autenticación

Acceso con correo y contraseña o código de un solo uso. Verificación de correo y recuperación con código. La configuración de producción exige email verificado y revoca sesiones al restablecer contraseña.

**Por decisión de Sandy se usa temporalmente el remitente compartido de pruebas de Neon (`auth@mail.myneon.app`).** Para abrir el servicio a gran escala debe configurarse SMTP propio. No se ha configurado Gmail personal como remitente ni solicitado su contraseña.

## Verificación

- `npm test`: modelo y validación del servidor.
- `npm run test:integration`: pruebas reales sobre la rama de desarrollo; crea datos temporales y los elimina. Comprueba propiedad, acceso compartido, concurrencia, cancelación, edición, revocación y borrado.
- `npm run test:http`: con el servidor local abierto y verificación de email desactivada únicamente en la rama de desarrollo, comprueba alta/acceso/salida, sesión revocada, autorizaciones HTTP, reservas y protección de origen con cuentas temporales.
- `npm run check`
- `npm run build`

Nunca ejecutar las pruebas de integración con datos o credenciales de producción. Las migraciones son idempotentes y no borran datos.

## Publicación y versión anterior

Vercel sirve la nueva aplicación. GitHub Pages solo puede servir la página de transición (`index.html`) y exportar las listas locales antiguas. Las listas de la demo no se transfieren automáticamente entre dominios: descargar el JSON desde Pages e importarlo en la cuenta nueva. Las reservas de la demo no se importan. Los enlaces viejos contenían copias y no se convierten en enlaces seguros automáticamente.

Los estilos están centralizados en `styles.css`; los motivos SVG y nombres de temas y paletas se conservan. Crédito: *hecho por Sandy Cadín Azócar*.
