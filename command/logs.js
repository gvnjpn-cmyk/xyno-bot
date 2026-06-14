import fs   from 'fs';
import path from 'path';

const LOG_DIR = path.resolve(process.cwd(), 'logs');

const handler = async (m, plug) => {
    const { sock, chatId, reply, config, m: msg } = plug;

    if (!fs.existsSync(LOG_DIR)) return reply('📭 Belum ada log.');

    const files = fs.readdirSync(LOG_DIR)
        .filter(f => f.endsWith('.log'))
        .sort()
        .reverse()
        .slice(0, 3);

    if (!files.length) return reply('📭 Belum ada log.');

    const latest  = path.join(LOG_DIR, files[0]);
    const content = fs.readFileSync(latest, 'utf8');
    const lines   = content.split('\n').filter(Boolean);
    const last50  = lines.slice(-50).join('\n');

    if (last50.length > 4000) {
        // kirim sebagai file
        const buf = Buffer.from(last50, 'utf8');
        await sock.sendMessage(chatId, {
            document: buf,
            mimetype: 'text/plain',
            fileName: files[0]
        }, { quoted: msg });
    } else {
        await reply(`📋 *Log Terbaru (${files[0]})*\n\n\`\`\`\n${last50}\n\`\`\``);
    }
};

handler.command = ['logs', 'log'];
handler.owner   = true;
handler.limit   = false;

export default handler;
