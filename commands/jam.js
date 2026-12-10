const { jamSekarang } = require('../lib/utils');
module.exports = { name: 'jam', aliases: ['waktu'], description: 'Waktu sekarang (WIB)', handler: async (sock, msg, sender) => {
    await sock.sendMessage(sender, { text: 'Sekarang: ' + jamSekarang() });
}};
