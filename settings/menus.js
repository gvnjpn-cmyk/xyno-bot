const menus = {
    general: {
        title: 'GENERAL',
        groups: [
            {
                icon: 'ᡣ𐭩',
                name: 'Info',
                commands: ['menu', 'ping', 'info', 'id', 'cn']
            },
            {
                icon: 'ᡣ𐭩',
                name: 'Bonus',
                commands: ['followclaim']
            }
        ]
    },
    tools: {
        title: 'TOOLS',
        groups: [
            {
                icon: 'ᡣ𐭩',
                name: 'Media',
                commands: ['sticker', 'dl']
            },
            {
                icon: 'ᡣ𐭩',
                name: 'Utility',
                commands: ['qr', 'tr', 'aicoder']
            }
        ]
    },
    ai: {
        title: 'AI',
        groups: [
            {
                icon: 'ᡣ𐭩',
                name: 'Generate',
                commands: ['ai', 'flux']
            }
        ]
    },
    group: {
        title: 'GROUP',
        groups: [
            {
                icon: 'ᡣ𐭩',
                name: 'Manage',
                commands: ['kick', 'add', 'promote', 'demote', 'hidetag', 'swgc']
            },
            {
                icon: 'ᡣ𐭩',
                name: 'Security',
                commands: ['antilink', 'antitagsw']
            },
            {
                icon: 'ᡣ𐭩',
                name: 'Welcome',
                commands: ['intro', 'cn']
            }
        ]
    },
    owner: {
        title: 'OWNER',
        groups: [
            {
                icon: 'ᡣ𐭩',
                name: 'Monitor',
                commands: ['logs']
            },
            {
                icon: 'ᡣ𐭩',
                name: 'Broadcast',
                commands: ['bc', 'listgc']
            },
            {
                icon: 'ᡣ𐭩',
                name: 'System',
                commands: ['maintenance', 'addcmd', 'update', 'pull', 'grouponly']
            },
            {
                icon: 'ᡣ𐭩',
                name: 'Security',
                commands: ['blacklist', 'whitelist']
            }
        ]
    }
};

export const renderMenu = (key, prefix) => {
    const menu = menus[key];
    if (!menu) return null;

    let text = `ᯓ★ ${menu.title}\n`;
    for (const group of menu.groups) {
        text += `\n${group.icon} ${group.name}\n`;
        for (const cmd of group.commands) {
            text += `› ${prefix}${cmd}\n`;
        }
    }
    return text.trim();
};

export const renderAll = (prefix) => {
    let text = `ᯓ★ ALL MENU\n`;
    for (const [key, menu] of Object.entries(menus)) {
        text += `\n✦ ${menu.title}\n`;
        for (const group of menu.groups) {
            for (const cmd of group.commands) {
                text += `› ${prefix}${cmd}\n`;
            }
        }
    }
    return text.trim();
};

export const getCategories = () => Object.keys(menus);
export const getCategoryTitle = (key) => menus[key]?.title || key;
export default menus;
