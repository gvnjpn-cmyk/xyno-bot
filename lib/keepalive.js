// ===== CONNECTION KEEPALIVE =====
let pingInterval = null;

export const startKeepalive = (sock) => {
    if (pingInterval) clearInterval(pingInterval);

    pingInterval = setInterval(async () => {
        try {
            await sock.sendPresenceUpdate('available');
        } catch {}
    }, 30 * 1000); // ping setiap 30 detik
};

export const stopKeepalive = () => {
    if (pingInterval) {
        clearInterval(pingInterval);
        pingInterval = null;
    }
};
