// ===== GROUP METADATA CACHE =====
const groupCache = new Map();
const CACHE_TTL  = 5 * 60 * 1000; // 5 menit

export const getCachedGroupMeta = async (sock, jid) => {
    const cached = groupCache.get(jid);
    if (cached && Date.now() - cached.time < CACHE_TTL) return cached.data;

    const meta = await sock.groupMetadata(jid);
    groupCache.set(jid, { data: meta, time: Date.now() });
    return meta;
};

export const invalidateGroupCache = (jid) => groupCache.delete(jid);
export const clearGroupCache = () => groupCache.clear();

// ===== PLUGIN INDEX (cmd → plugin map) =====
let pluginIndex = new Map();

export const buildPluginIndex = (plugins) => {
    pluginIndex.clear();
    for (const plugin of plugins) {
        const commands = Array.isArray(plugin.command) ? plugin.command : [plugin.command];
        for (const cmd of commands) {
            pluginIndex.set(String(cmd).toLowerCase(), plugin);
        }
    }
};

export const getPlugin = (cmd) => pluginIndex.get(cmd.toLowerCase());

// ===== MEMORY CLEANUP =====
export const cleanupLimits = (userLimits, resetIntervalMs) => {
    const now = Date.now();
    for (const [key, data] of Object.entries(userLimits)) {
        if (now - data.lastUsed > resetIntervalMs * 2) {
            delete userLimits[key];
        }
    }
};
