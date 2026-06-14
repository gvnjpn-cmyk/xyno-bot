import fs   from 'fs';
import path from 'path';

const LOG_DIR  = path.resolve(process.cwd(), 'logs');
const MAX_SIZE = 5 * 1024 * 1024; // 5MB per file

const getLogPath = () => {
    const date = new Date().toISOString().split('T')[0];
    return path.join(LOG_DIR, `${date}.log`);
};

const ensureDir = () => {
    if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });
};

const write = (level, msg) => {
    try {
        ensureDir();
        const file = getLogPath();

        // rotate kalau file terlalu besar
        if (fs.existsSync(file) && fs.statSync(file).size > MAX_SIZE) {
            fs.renameSync(file, file.replace('.log', '-old.log'));
        }

        const line = `[${new Date().toISOString()}] [${level}] ${msg}\n`;
        fs.appendFileSync(file, line);
    } catch {}
};

export const logActivity = (jid, cmd) => write('CMD', `${jid} → ${cmd}`);
export const logError    = (msg)       => write('ERR', msg);
export const logInfo     = (msg)       => write('INF', msg);
export const logWarn     = (msg)       => write('WRN', msg);
