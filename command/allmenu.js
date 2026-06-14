import { renderAll } from '../settings/menus.js';

const handler = async (m, plug) => {
    const { sock, config, chatId, m: msg } = plug;

    await sock.sendMessage(chatId, {
        image:   { url: config.menuImage },
        caption: renderAll(config.prefix),
        footer:  config.namaBot,
        nativeFlow: [
            {
                text: '↩ Back to Menu',
                id:   `${config.prefix}menu`
            }
        ]
    }, { quoted: msg });
};

handler.command = ['allmenu'];
handler.tags    = ['general'];
handler.limit   = false;

export default handler;
