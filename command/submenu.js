import { renderMenu, getCategories, getCategoryTitle } from '../settings/menus.js';

const handler = async (m, plug) => {
    const { sock, config, chatId, command, m: msg } = plug;

    // command = kategori key (tools, ai, group, dll)
    const key  = command.toLowerCase();
    const text = renderMenu(key, config.prefix);

    if (!text) return;

    await sock.sendMessage(chatId, {
        image:   { url: config.menuImage },
        caption: text,
        footer:  config.namaBot,
        nativeFlow: [
            {
                text: '↩ Back to Menu',
                id:   `${config.prefix}menu`
            }
        ]
    }, { quoted: msg });
};

handler.command = ['tools', 'aimenu', 'groupmenu', 'ownermenu', 'general'];
handler.tags    = ['general'];
handler.limit   = false;

export default handler;
