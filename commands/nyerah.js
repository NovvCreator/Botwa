const tebak = require('./tebak');
module.exports = { name: 'nyerah', aliases: ['giveup'], description: 'Menyerah dari game tebak', handler: async (sock, msg, sender) => {
    const game = tebak.games.get(sender);
    if (!game) { await sock.sendMessage(sender, { text: 'Kamu tidak sedang bermain.' }); return; }
    tebak.games.delete(sender);
    await sock.sendMessage(sender, { text: 'Kamu menyerah. Angkanya ' + game.angka + '.' });
}};
