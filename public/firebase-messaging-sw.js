// firebase-messaging-sw.js — colocar en /public/firebase-messaging-sw.js
// Este archivo DEBE estar en la raíz del dominio para que el Service Worker
// tenga acceso al scope correcto.

importScripts('https://www.gstatic.com/firebasejs/10.11.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.11.1/firebase-messaging-compat.js');

// La config se inyecta desde el portal al instalar el SW (ver Portal/Comunicados.jsx)
// Si no está disponible via self.__fcmConfig, se lee de los parámetros de instalación.
const firebaseConfig = self.__fcmConfig || {
    apiKey:            '',
    authDomain:        '',
    projectId:         '',
    storageBucket:     '',
    messagingSenderId: '',
    appId:             '',
};

if (firebaseConfig.projectId) {
    firebase.initializeApp(firebaseConfig);

    const messaging = firebase.messaging();

    // ── Mensajes recibidos en background ─────────────────────────────────────
    messaging.onBackgroundMessage((payload) => {
        const title = payload.notification?.title ?? 'Escuela Primaria';
        const body  = payload.notification?.body  ?? '';
        const data  = payload.data ?? {};

        const options = {
            body,
            icon:  '/favicon.ico',
            badge: '/favicon.ico',
            tag:   data.tipo ?? 'general',
            data:  {
                url: data.tipo === 'ausencia'
                    ? '/portal-familias/comunicados'
                    : data.tipo === 'mensaje'
                        ? '/portal-familias/mensajes'
                        : '/portal-familias/dashboard',
            },
            requireInteraction: data.tipo === 'urgente',
        };

        self.registration.showNotification(title, options);
    });

    // ── Click en la notificación → abrir la URL correspondiente ───────────────
    self.addEventListener('notificationclick', (event) => {
        event.notification.close();
        const url = event.notification.data?.url ?? '/portal-familias/dashboard';

        event.waitUntil(
            clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
                for (const client of windowClients) {
                    if (client.url.includes(self.location.origin) && 'focus' in client) {
                        client.navigate(url);
                        return client.focus();
                    }
                }
                return clients.openWindow(url);
            })
        );
    });
}
