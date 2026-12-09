
/* ============================================
   HCFC CHOIR - UNIFIED PWA + FCM SERVICE WORKER
   Firebase SDK 10.7.0
============================================ */

// 1. CUSTOM NOTIFICATION CLICK HANDLER
// Must be registered before Firebase scripts.

self.addEventListener("notificationclick", (event) => {
    event.notification.close();

    if (event.action === "close") return;

    const data = event.notification.data || {};

    let target = new URL(
        data.url || "/?page=chat",
        self.location.origin
    );

    if (target.origin !== self.location.origin) {
        target = new URL("/?page=chat", self.location.origin);
    }

    event.waitUntil(
        clients.matchAll({
            type: "window",
            includeUncontrolled: true
        }).then(async (windows) => {

            for (const client of windows) {
                if (client.url.startsWith(self.location.origin)) {
                    if ("navigate" in client) {
                        await client.navigate(target.href);
                    }

                    return client.focus();
                }
            }

            return clients.openWindow(target.href);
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

// 3. FIREBASE CONFIG
firebase.initializeApp({
    apiKey: "AIzaSyBaL44npcmLRcAX4cAo8duE-V5Sn_wbALQ",
    authDomain: "choir-system-9745a.firebaseapp.com",
    projectId: "choir-system-9745a",
    storageBucket: "choir-system-9745a.firebasestorage.app",
    messagingSenderId: "14825832420",
    appId: "1:14825832420:web:502ea3315c8623fc57d1f1"
});

const messaging = firebase.messaging();

// 4. BACKGROUND PUSH NOTIFICATIONS
messaging.onBackgroundMessage(async (payload) => {

    console.log("HCFC CHOIR: Background message", payload);

    // FCM handles notification-payload messages automatically.
    // Avoid displaying them twice.
    if (payload.notification) return;

    const data = payload.data || {};

    const title = data.title || "HCFC CHOIR";

    const body = data.body ||
        "Ufite ubutumwa bushya mu itsinda.";

    return self.registration.showNotification(title, {

        body,

        icon: "/favicon-maskable.png",

        badge: "/favicon-maskable.png",

        tag: data.messageId || "hcfc-message",

        renotify: true,

        requireInteraction: true,

        silent: false,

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
    });
});

// 5. PWA OFFLINE CACHE
const CACHE_NAME = "hcfc-choir-v2";

const urlsToCache = [
    "/",
    "/index.html",
    "/member.html",
    "/manifest.json",
    "/favicon-maskable.png"
];

// INSTALL
self.addEventListener("install", (event) => {

    console.log("HCFC: Installing unified service worker");

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
            .catch(error => {
                console.warn("HCFC cache warning:", error);
            })
            .then(() => self.skipWaiting())
    );
});

// ACTIVATE
self.addEventListener("activate", (event) => {

    event.waitUntil(
        caches.keys()
            .then(cacheNames => Promise.all(
                cacheNames.map(cacheName => {
                    // Delete only old HCFC caches.
                    if (
                        cacheName.startsWith("hcfc-choir-") &&
                        cacheName !== CACHE_NAME
                    ) {
                        return caches.delete(cacheName);
                    }
                })
            ))
            .then(() => self.clients.claim())
    );
});

// 6. FETCH - NETWORK FIRST
self.addEventListener("fetch", (event) => {

    const request = event.request;
    const url = new URL(request.url);

    if (
        request.method !== "GET" ||
        url.origin !== self.location.origin ||
        url.href.includes("firestore") ||
        url.href.includes("firebase") ||
        url.href.includes("cloudinary") ||
        url.href.includes("googleapis") ||
        url.href.includes("gstatic")
    ) {
        return;
    }

    event.respondWith(
        fetch(request)
            .then(response => {

                if (response && response.status === 200) {

                    const copy = response.clone();

                    event.waitUntil(
                        caches.open(CACHE_NAME)
                            .then(cache => cache.put(request, copy))
                    );
                }

                return response;
            })
            .catch(async () => {

                const cached = await caches.match(request);

                if (cached) return cached;

                if (request.mode === "navigate") {
                    return caches.match("/index.html");
                }

                return Response.error();
            })
    );
});

console.log("HCFC CHOIR unified PWA + FCM ready.");
