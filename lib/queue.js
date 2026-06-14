// ===== MESSAGE QUEUE =====
// Proses pesan satu per satu per chat biar tidak crash kalau spam

const queues = new Map();

export const enqueue = (chatId, fn) => {
    if (!queues.has(chatId)) queues.set(chatId, Promise.resolve());

    const current = queues.get(chatId);
    const next    = current.then(() => fn()).catch(() => {});
    queues.set(chatId, next);

    // cleanup setelah selesai
    next.then(() => {
        if (queues.get(chatId) === next) queues.delete(chatId);
    });
};
