module.exports = {
    name: 'halo',
    aliases: ['hai', 'hi', 'hello', 'p'],
    description: 'Sapaan ramah',
    handler: async (sock, msg, sender) => {
        await sock.sendMessage(sender, { text: 'Halo juga! Saya bot hiburan. Ketik "menu" untuk melihat perintah yang tersedia.' });
    }
};
