const db = require('../lib/database');

module.exports = {
    name: 'daily',
    aliases: ['klaim'],
    description: 'Klaim koin gratis setiap hari',
    handler: async (sock, msg, sender) => {
        const jid = msg.key.participantPn || msg.key.participant || msg.key.remoteJid;
        const name = msg.pushName || jid.split('@')[0];
        
        const user = db.getUser(jid, name);
        const now = Date.now();
        const cooldown = 24 * 60 * 60 * 1000; // 24 Jam

        if (now - user.lastDaily < cooldown) {
            const sisa = cooldown - (now - user.lastDaily);
            const jam = Math.floor(sisa / (1000 * 60 * 60));
            const menit = Math.floor((sisa % (1000 * 60 * 60)) / (1000 * 60));
            await sock.sendMessage(sender, { text: `⏳ Kamu sudah klaim hari ini. Kembali lagi dalam *${jam} jam ${menit} menit*.` });
            return;
        }

        const dbRaw = db.loadDB();
        dbRaw[jid].lastDaily = now;
        db.saveDB(dbRaw);

        const reward = db.addReward(jid, name, 50, 20); // Dapat 50 koin, 20 XP
        
        let pesan = `🎁 *KLAIM HARIAN BERHASIL!*\n\n+50 🪙 Koin\n+20 ✨ XP\n\nTotal Koin: *${reward.coins}*\n`;
        if (reward.naikLevel) pesan += `\n🎉 *LEVEL UP!* Kamu sekarang Level *${reward.level}*!`;

        await sock.sendMessage(sender, { text: pesan });
    }
};
