# Prueba WebSocket con Node.js

Una página de prueba para enviar mensajes de texto a Node.js y recibir el mismo contenido por WebSocket.

## Ejecutar en Windows, Linux o macOS

Requiere Node.js 22 o superior. Ejecutá estos comandos en una terminal desde la carpeta del repositorio.

```sh
npm ci
npm start
```

Abrí [http://127.0.0.1:3000](http://127.0.0.1:3000) en el navegador. Cuando figure **Conectado**, escribí un mensaje y pulsá **Enviar**. El registro debe mostrar **Enviado** y **Recibido** con el mismo texto. Los botones de conexión permiten cerrar y volver a abrir el WebSocket. Cada pestaña recibe únicamente el eco de sus propios mensajes.

El servidor sirve la página y acepta conexiones WebSocket en `/ws` por el mismo puerto. Por defecto escucha en `127.0.0.1:3000`. Las variables de entorno `HOST` y `PORT` permiten cambiar la dirección y el puerto. Si un proxy sirve la página por HTTPS, el navegador usa `wss://` y el proxy debe reenviar la actualización de conexión a `/ws`.

## Publicar bajo /pruenodejs

Para servir la demo en [https://andronio.net/pruenodejs](https://andronio.net/pruenodejs), configurá `BASE_PATH=/pruenodejs` en la aplicación Node.js. En cPanel con Passenger, usá `app.js` como archivo de inicio. Para probar la configuración desde una terminal Linux, ejecutá estos comandos.

```sh
npm ci
BASE_PATH=/pruenodejs npm start
```

En el servidor, el proxy debe dirigir `/pruenodejs` y sus subrutas a la aplicación Node.js, incluida la conexión WebSocket en `/pruenodejs/ws`. La aplicación acepta que el proxy conserve o quite el prefijo al reenviar la solicitud. El navegador usa `wss://andronio.net/pruenodejs/ws` cuando la página se abre por HTTPS.
