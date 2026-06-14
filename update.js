import AdmZip   from 'adm-zip';
import simpleGit from 'simple-git';
import fs        from 'fs';
import path      from 'path';
import { downloadMediaMessage } from '@itsliaaa/baileys';

const ROOT = process.cwd();

const handler = async (m, plug) => {
    const { sock, chatId, reply, react, config, m: msg } = plug;

    const mtype      = Object.keys(msg.message || {})[0];
    const isZip      = mtype === 'documentMessage' &&
                       (msg.message.documentMessage?.mimetype === 'application/zip' ||
                        msg.message.documentMessage?.fileName?.endsWith('.zip'));

    const quotedMsg  = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const isQuotedZip = quotedMsg?.documentMessage?.mimetype === 'application/zip' ||
                        quotedMsg?.documentMessage?.fileName?.endsWith('.zip');

    if (!isZip && !isQuotedZip) {
        return reply(
`*📦 BOT UPDATER*

Kirim file ZIP berisi file yang ingin di-update, lalu ketik:
\`${config.prefix}update\`

Atau quote file ZIP lalu ketik \`${config.prefix}update\`

*Contoh isi ZIP:*
• \`command/menu.js\`
• \`command/info.js\`
• \`handler.js\`
• \`settings/config.js\`

Bot akan:
1. Extract ZIP ke folder bot
2. Push ke GitHub (backup)
3. Restart otomatis`
        );
    }

    await react('⏳');
    await reply('🔄 Memproses update... bot akan restart sebentar.');

    try {
        // ===== 1. DOWNLOAD ZIP =====
        const docMsg = isZip ? msg : { message: quotedMsg };
        const buffer = await downloadMediaMessage(
            docMsg,
            'buffer', {},
            { reuploadRequest: sock.updateMediaMessage }
        );

        // ===== 2. EXTRACT ZIP =====
        const zip     = new AdmZip(buffer);
        const entries = zip.getEntries();
        let   updated = [];

        for (const entry of entries) {
            if (entry.isDirectory) continue;

            const entryName = entry.entryName;
            const destPath  = path.resolve(ROOT, entryName);
            const destDir   = path.dirname(destPath);

            // keamanan: pastikan tidak keluar dari ROOT
            if (!destPath.startsWith(ROOT)) {
                console.log(`[UPDATE] Skipped (unsafe path): ${entryName}`);
                continue;
            }

            if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
            fs.writeFileSync(destPath, entry.getData());
            updated.push(entryName);
            console.log(`[UPDATE] Updated: ${entryName}`);
        }

        if (!updated.length) {
            await react('❌');
            return reply('❌ Tidak ada file yang berhasil di-extract dari ZIP.');
        }

        // ===== 3. PUSH KE GITHUB =====
        const GITHUB_TOKEN  = config.github?.token;
        const GITHUB_REPO   = config.github?.repo;
        const GITHUB_BRANCH = config.github?.branch || 'main';

        if (GITHUB_TOKEN && GITHUB_REPO) {
            try {
                const remoteUrl = `https://${GITHUB_TOKEN}@github.com/${GITHUB_REPO}.git`;
                const git       = simpleGit(ROOT);

                await git.addConfig('user.email', 'bot@auto-update.com');
                await git.addConfig('user.name', config.namaBot);
                await git.add('.');
                await git.commit(`auto-update: ${updated.length} file(s) — ${new Date().toISOString()}`);
                await git.push(remoteUrl, GITHUB_BRANCH);

                console.log('[UPDATE] Pushed to GitHub');
            } catch (gitErr) {
                console.log('[UPDATE] Git push failed:', gitErr.message);
                // lanjut restart meski git gagal
            }
        } else {
            console.log('[UPDATE] GitHub env tidak di-set, skip git push.');
        }

        // ===== 4. NOTIF + RESTART =====
        const fileList = updated.map(f => `• \`${f}\``).join('\n');
        await sock.sendMessage(chatId, {
            text:
`✅ *Update Berhasil!*

📦 ${updated.length} file di-update:
${fileList}

🔄 Bot akan restart dalam 3 detik...
📢 Notif online akan dikirim setelah restart.`
        });

        // simpan info owner & chat untuk notif setelah restart
        const notifData = { ownerJid: chatId, time: Date.now() };
        const dataDir   = path.resolve(ROOT, 'data');
        if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
        fs.writeFileSync(
            path.resolve(dataDir, '.update-notif.json'),
            JSON.stringify(notifData)
        );

        setTimeout(() => process.exit(0), 3000);

    } catch (e) {
        await react('❌');
        await reply(`❌ Update gagal: ${e.message}`);
    }
};

handler.command = ['update'];
handler.owner   = true;
handler.limit   = false;

export default handler;
