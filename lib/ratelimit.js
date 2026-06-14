// ===== RATE LIMIT + COOLDOWN =====

const userCooldowns = new Map();  // cmd+jid → last used timestamp
const COOLDOWN_MS   = 3000;       // 3 detik per command per user

const spamCount  = new Map();     // jid → { count, firstAt }
const SPAM_LIMIT = 5;             // max 5 command dalam 5 detik
const SPAM_WINDOW = 5000;

export const isCooldown = (jid, cmd) => {
    const key  = `${jid}:${cmd}`;
    const last = userCooldowns.get(key);
    if (!last) return false;
    return Date.now() - last < COOLDOWN_MS;
};

export const setCooldown = (jid, cmd) => {
    userCooldowns.set(`${jid}:${cmd}`, Date.now());
};

export const getRemainingCooldown = (jid, cmd) => {
    const key  = `${jid}:${cmd}`;
    const last = userCooldowns.get(key);
    if (!last) return 0;
    return Math.max(0, Math.ceil((COOLDOWN_MS - (Date.now() - last)) / 1000));
};

export const isSpamming = (jid) => {
    const now  = Date.now();
    const data = spamCount.get(jid);

    if (!data || now - data.firstAt > SPAM_WINDOW) {
        spamCount.set(jid, { count: 1, firstAt: now });
        return false;
    }

    data.count++;
    if (data.count > SPAM_LIMIT) return true;
    return false;
};

// cleanup setiap 10 menit
setInterval(() => {
    const now = Date.now();
    for (const [key, ts] of userCooldowns) {
        if (now - ts > COOLDOWN_MS * 2) userCooldowns.delete(key);
    }
    for (const [key, data] of spamCount) {
        if (now - data.firstAt > SPAM_WINDOW * 2) spamCount.delete(key);
    }
}, 10 * 60 * 1000);
