const db = require('../lib/database');

module.exports = {
    name: 'top',
    aliases: ['leaderboard', 'rank'],
    description: 'Lihat peringkat terkaya di grup',
    handler: async (sock, msg, sender) => {
        const topUsers = db.getTopUsers();
        if (topUsers.length === 0) return sock.sendMessage(sender, { text: 'Belum ada data pemain.' });

        let teks = '🏆 *PAPAN PERINGKAT GLOBAL* 🏆\n━━━━━━━━━━━━━━━━━━\n';
        let mentions = [];
        
        topUsers.forEach((u, i) => {
            const rank = db.getRank(u.level);
            teks += `${i + 1}. *${u.name}* (Lv ${u.level})\n    🪙 ${u.coins} | ${rank}\n`;
            mentions.push(u.jid);
        });
        teks += '━━━━━━━━━━━━━━━━━━';

        await sock.sendMessage(sender, { text: teks, mentions });
    }
};
