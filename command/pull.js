import simpleGit from 'simple-git';
import fs        from 'fs';
import path      from 'path';

const ROOT = process.cwd();

const handler = async (m, plug) => {
    const { sock, chatId, reply, react, config } = plug;

    const GITHUB_TOKEN  = config.github?.token;
    const GITHUB_REPO   = config.github?.repo;
    const GITHUB_BRANCH = config.github?.branch || 'main';

    if (!GITHUB_REPO) {
        return reply(
`❌ GitHub repo belum diset.

Isi di settings/config.js:
github: {
  token:  'ghp_xxxxx',
  repo:   'username/repo',
  branch: 'main'
}`
        );
    }

    await react('⏳');
    await reply('🔄 Menarik update dari GitHub...');

    try {
        const git = simpleGit(ROOT);
        const remoteUrl = GITHUB_TOKEN
            ? `https://${GITHUB_TOKEN}@github.com/${GITHUB_REPO}.git`
            : `https://github.com/${GITHUB_REPO}.git`;

        // cek ada perubahan lokal yang belum di-commit
        const status = await git.status();
        if (status.files.length > 0) {
            await git.add('.');
            await git.commit(`local changes before pull — ${new Date().toISOString()}`);
        }

        await git.fetch(remoteUrl, GITHUB_BRANCH);
        const pullResult = await git.pull(remoteUrl, GITHUB_BRANCH, { '--no-rebase': null });

        const changedFiles = pullResult.files || [];

        if (!changedFiles.length) {
            await react('✅');
            return reply('✅ Bot sudah up to date! Tidak ada perubahan dari GitHub.');
        }

        const fileList = changedFiles.slice(0, 20).map(f => `• \`${f}\``).join('\n');
        const more = changedFiles.length > 20 ? `\n...dan ${changedFiles.length - 20} file lainnya` : '';

        await sock.sendMessage(chatId, {
            text:
`✅ *Pull Berhasil!*

📦 ${changedFiles.length} file diupdate:
${fileList}${more}

🔄 Bot akan restart dalam 3 detik...`
        });

        // simpan info untuk notif online
        const notifData = { ownerJid: chatId, time: Date.now() };
        const dataDir = path.resolve(ROOT, 'data');
        if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
        fs.writeFileSync(path.resolve(dataDir, '.update-notif.json'), JSON.stringify(notifData));

        setTimeout(() => process.exit(0), 3000);

    } catch (e) {
        await react('❌');
        await reply(`❌ Pull gagal: ${e.message}\n\nKemungkinan ada konflik atau perubahan lokal yang belum di-push. Coba ${config.prefix}update manual via ZIP.`);
    }
};

handler.command = ['pull', 'gitpull'];
handler.owner   = true;
handler.limit   = false;

export default handler;
