# Pagos de la Academia con Paddle

Paddle cobra (tarjeta, PayPal, Apple Pay, Google Pay), emite las facturas y paga los impuestos de cada país como «comerciante registrado». El juego solo abre la ventana de pago de Paddle; **ninguna clave secreta va en el juego**.

## Cómo funciona
1. El estudiante entra con su cuenta del juego y toca «Mensual · US$5», «Anual · US$45», o «Suscribirme · US$20». El certificado final es gratis al completar el curso.
2. Se abre la ventana de Paddle. La compra lleva el usuario del juego (`customData.usuario`).
3. Paddle avisa a la función `paddle-webhook` de Supabase. La función comprueba la firma de Paddle y guarda el pago en `odisea_pagos`.
4. El juego consulta el plan (`odisea_acad_plan`) y desbloquea los 8 semestres. La cancelación y el cambio de tarjeta se hacen con los enlaces de Paddle que aparecen en la Academia.

## Puesta en marcha

### 1. Paddle: productos y precios
En **Paddle → Catalog → Products** crea:

| Producto | Precio | Tipo |
|---|---|---|
| Academia | US$5 al mes | recurrente mensual |
| Academia | US$45 al año | recurrente anual (mismo producto) |
| Docente / Aula | US$20 al mes | recurrente mensual |

Cada precio tiene un ID que empieza por `pri_`.

### 2. Paddle: dominio y token del cliente
- **Checkout → Website approval** (o *Checkout settings*): agrega `filosofiaparasereshumanos-ux.github.io`, más tu dominio propio si lo usas. En modo real, Paddle debe aprobarlo.
- **Developer tools → Authentication → Client-side tokens**: crea un token. Empieza por `live_` y es **público por diseño**, por lo que puede ir en el juego. No es la API key, que empieza por `pdl_` y nunca se comparte.

Envía a quien mantiene el juego los 3 `pri_…` y el token `live_…`. Con eso se activa el cobro.

### 3. Supabase: tablas y funciones
**SQL Editor**: pega entero `tools/cuentas6.sql` y pulsa **Run**. Luego ejecuta el `insert` del final de ese archivo con tus 3 `pri_…`.

### 4. Supabase: la función que recibe los avisos
1. **Edge Functions → Deploy a new function → Via Editor**. Nombre: `paddle-webhook`.
2. Pega el contenido de `supabase/functions/paddle-webhook/index.ts` y despliega.
3. En los ajustes de la función, desactiva **Verify JWT** (Paddle no envía sesión de Supabase).

### 5. Paddle: destino de notificaciones
1. **Developer tools → Notifications → New destination**.
2. URL: `https://xmslbqzmztcaoddchzsz.supabase.co/functions/v1/paddle-webhook`
3. Eventos: `subscription.created`, `subscription.updated`, `subscription.activated`, `subscription.canceled`, `subscription.past_due`, `subscription.paused`, `subscription.resumed`, `transaction.completed`.
4. Guarda y copia la **clave secreta** del destino.

### 6. Supabase: el secreto
**Edge Functions → Secrets → Add new secret**:
- Nombre: `PADDLE_WEBHOOK_SECRET`
- Valor: la clave secreta del paso 5.

No la pegues en ningún chat ni en el código.

## Probar
- En Paddle, en el destino de notificaciones, usa **Send test event**. En Supabase, **Edge Functions → paddle-webhook → Logs** debe mostrar respuestas 200.
- Para probar compras sin cobrar, usa el entorno *sandbox* de Paddle (sandbox-vendors.paddle.com) con tokens `test_…`, y pon `env: 'sandbox'` en `src/09d-academia-pago.js`.

## Ver los pagos
**Table Editor → odisea_pagos**: usuario, plan, estado y vencimiento. `odisea_paddle_avisos` guarda cada aviso recibido.

## Seguridad
- La función rechaza los avisos sin firma válida de Paddle o con más de 5 minutos de antigüedad.
- `odisea_paddle_evento` no se puede llamar desde el juego: solo la función, conectada directamente a la base de datos.
- El plan lo decide el precio pagado (`odisea_paddle_precios`), no lo que envía el navegador.
- Un aviso viejo que llega tarde no pisa uno más nuevo, y un aviso repetido no se procesa dos veces.

## Estado
- Diciembre de 2026: dominio aprobado por Paddle, primer pago real (PayPal) verificado de punta a punta y bloqueo activado (`bloquear: true` en `src/09d-academia-pago.js`): las semanas 3 a 10 de cada semestre requieren plan Academia, Docente o una institución vigente.
- La función de Supabase quedó publicada con la dirección `quick-responder`: `https://xmslbqzmztcaoddchzsz.supabase.co/functions/v1/quick-responder`.
