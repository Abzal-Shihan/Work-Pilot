self.addEventListener("push", (event) => {
    let payload = {};
    const rawPayload = event.data ? event.data.text() : "";

    try {
        payload = rawPayload ? JSON.parse(rawPayload) : {};
    } catch {
        payload = {
            body: rawPayload || "You have a new WorkPilot update."
        };
    }

    event.waitUntil(
        self.registration.showNotification(payload.title || "WorkPilot", {
            body: payload.body || "You have a new WorkPilot update.",
            icon: "/favicon.svg",
            badge: "/favicon.svg",
            tag: payload.tag || "workpilot-update",
            data: {
                url: payload.url || "/employee/notifications"
            }
        })
    );
});

self.addEventListener("notificationclick", (event) => {
    event.notification.close();

    const targetUrl = new URL(
        event.notification.data?.url || "/employee/notifications",
        self.location.origin
    ).href;

    event.waitUntil(
        self.clients.matchAll({
            type: "window",
            includeUncontrolled: true
        }).then((clients) => {
            const matchingClient = clients.find(
                (client) => client.url === targetUrl
            );

            if (matchingClient) {
                return matchingClient.focus();
            }

            return self.clients.openWindow(targetUrl);
        })
    );
});
