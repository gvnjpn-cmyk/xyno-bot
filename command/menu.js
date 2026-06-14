const handler = async (m, plug) => {
    const { sock, config, chatId, senderJid, senderLid, m: msg } = plug;

    const senderNum = (senderLid || senderJid).replace(/@.+/, '');
    const mentions  = [senderLid || senderJid];

    await sock.sendMessage(chatId, {
        image:    { url: config.menuImage },
        caption:
`I am an automated system designed to assist you 24/7.
Whatever you need — just ask.

Hey, @${senderNum}. Choose a category below to get started.`,
        footer:   `${config.namaBot} · Prefix: ${config.prefix}`,
        mentions,
        nativeFlow: [
            {
                text: 'Show Menu',
                sections: [
                    {
                        title: 'Navigation',
                        rows: [
                            { header: '', title: 'All Menu',  description: 'View all commands',        id: `${config.prefix}allmenu`,  icon: 'default' },
                            { header: '', title: 'General',   description: 'General commands',         id: `${config.prefix}general`,  icon: 'default' },
                            { header: '', title: 'Tools',     description: 'Utility & media tools',    id: `${config.prefix}tools`,    icon: 'default' },
                            { header: '', title: 'AI',        description: 'AI-powered features',      id: `${config.prefix}aimenu`,   icon: 'default' },
                            { header: '', title: 'Group',     description: 'Group management',         id: `${config.prefix}groupmenu`,icon: 'default' },
                            { header: '', title: 'Owner',     description: 'Owner panel',              id: `${config.prefix}ownermenu`,icon: 'default' },
                            { header: '', title: 'Info',      description: 'Bot information',          id: `${config.prefix}info`,     icon: 'default' }
                        ]
                    }
                ],
                icon: 'default'
            }
        ]
    }, { quoted: msg });
};

handler.command = ['menu', 'start', 'help'];
handler.tags    = ['general'];
handler.limit   = false;

export default handler;
