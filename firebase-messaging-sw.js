
/* =========================================
   HCFC CHOIR - FIREBASE BACKGROUND PUSH
   Firebase SDK 10.7.0
========================================= */

// 1. HANDLE NOTIFICATION CLICK FIRST
self.addEventListener("notificationclick", (event) => {
    event.notification.close();

    if (event.action === "close") return;

    const data = event.notification.data || {};

    let targetUrl = new URL(
        data.url || "/?page=chat",
        self.location.origin
    );

    // Only allow links belonging to HCFC CHOIR.
    if (targetUrl.origin !== self.location.origin) {
        targetUrl = new URL("/?page=chat", self.location.origin);
    }

    event.waitUntil(
        clients.matchAll({
            type: "window",
            includeUncontrolled: true
        }).then(async (clientList) => {

            for (const client of clientList) {
                if (client.url.startsWith(self.location.origin)) {
                    if ("navigate" in client) {
                        await client.navigate(targetUrl.href);
                    }

                    return client.focus();
                }
            }

            return clients.openWindow(targetUrl.href);
        })
    );
});

// 2. FIREBASE SDK
importScripts(
    "https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js"
);

importScripts(
    "https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js"
);

// 3. FIREBASE CONFIGURATION
firebase.initializeApp({
    apiKey: "AIzaSyBaL44npcmLRcAX4cAo8duE-V5Sn_wbALQ",
    authDomain: "choir-system-9745a.firebaseapp.com",
    projectId: "choir-system-9745a",
    storageBucket: "choir-system-9745a.firebasestorage.app",
    messagingSenderId: "14825832420",
    appId: "1:14825832420:web:502ea3315c8623fc57d1f1"
});

const messaging = firebase.messaging();

// 4. BACKGROUND MESSAGE HANDLER
messaging.onBackgroundMessage(async (payload) => {

    console.log("HCFC CHOIR background message:", payload);

    /*
      FCM automatically displays notification payloads
      when the application is in the background.

      Therefore, do not display them again.
    */
    if (payload.notification) {
        return;
    }

    // Data-only messages are displayed manually.
    const data = payload.data || {};

    const title = data.title || "HCFC CHOIR";

    const body = data.body ||
        "Ufite ubutumwa bushya mu itsinda.";

    const notificationOptions = {
        body: body,

        icon: "/favicon-maskable.png",

        badge: "/favicon-maskable.png",

        tag: data.messageId || "hcfc-group-chat",

        renotify: true,

        requireInteraction: true,

        silent: false,

        vibrate: [200, 100, 200],

        data: {
            url: data.url || "/?page=chat",
            messageId: data.messageId || "",
            type: data.type || "chat"
        },

        actions: [
            {
                action: "open",
                title: "Fungura HCFC"
            },
            {
                action: "close",
                title: "Funga"
            }
        ]
    };

    if (data.image) {
        notificationOptions.image = data.image;
    }

    await self.registration.showNotification(
        title,
        notificationOptions
    );
});

console.log("HCFC CHOIR Firebase Messaging Service Worker ready.");
