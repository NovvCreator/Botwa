const db = require('../lib/database');

module.exports = {
    name: 'profil',
    aliases: ['me', 'uang'],
    description: 'Lihat kartu profil RPG kamu',
    handler: async (sock, msg, sender) => {
        const jid = msg.key.participantPn || msg.key.participant || msg.key.remoteJid;
        const name = msg.pushName || jid.split('@')[0];
        
        const user = db.getUser(jid, name);
        const rank = db.getRank(user.level);
        const xpButuh = user.level * 100;

        const teks = `╭───「 *KARTU PROFIL* 」───
│ 👤 Nama  : *${user.name}*
│ 🏅 Gelar : ${rank}
│ 📊 Level : *${user.level}*
│ ✨ XP    : ${user.xp} / ${xpButuh}
│ 🪙 Koin  : *${user.coins} Koin*
╰───────────────────────
_Ketik .daily untuk klaim koin gratis!_`;

        await sock.sendMessage(sender, { text: teks });
    }
};
