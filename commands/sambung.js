const games = new Map();
const db = require('../lib/database');

module.exports = {
    name: 'sambung',
    aliases: ['sk'],
    description: 'Main sambung kata bareng grup',
    games: games,
    
    handler: async (sock, msg, sender, args) => {
        const cmd = args.split(' ')[0].toLowerCase();
        const jid = msg.key.participantPn || msg.key.participant || msg.key.remoteJid;
        
        if (!sender.endsWith('@g.us')) return sock.sendMessage(sender, { text: 'Game ini cuma bisa dimainkan di dalam grup!' });

        if (cmd === 'buat') {
            if (games.has(sender)) return sock.sendMessage(sender, { text: 'Masih ada game berjalan. Ketik .sambung batal' });
            games.set(sender, { status: 'lobby', host: jid, players: [jid], turn: 0, lastWord: '', usedWords: [], isProcessing: false });
            await sock.sendMessage(sender, { text: '📝 *LOBI SAMBUNG KATA DIBUAT!*\n\nKetik *.sambung join* untuk ikut.\nMinimal 2 orang.\nJika sudah cukup, ketik *.sambung mulai*.' });
            return;
        }

        if (cmd === 'join') {
            const game = games.get(sender);
            if (!game || game.status !== 'lobby') return sock.sendMessage(sender, { text: 'Tidak ada lobi.' });
            if (game.players.includes(jid)) return sock.sendMessage(sender, { text: 'Kamu sudah join.' });
            game.players.push(jid);
            await sock.sendMessage(sender, { text: `✅ Berhasil join! Total pemain: ${game.players.length} orang.` });
            return;
        }

        if (cmd === 'mulai') {
            const game = games.get(sender);
            if (!game || game.status !== 'lobby') return;
            if (game.players.length < 2) return sock.sendMessage(sender, { text: 'Minimal 2 orang untuk mulai!' });
            
            game.status = 'playing';
            game.turn = 0;
            await sock.sendMessage(sender, { text: `🎮 *GAME DIMULAI!*\n\nGiliran pertama: @${game.players[0].split('@')[0]}\nSilakan kirim kata pertama.`, mentions: [game.players[0]] });
            return;
        }

        if (cmd === 'batal') {
            const game = games.get(sender);
            if (game) {
                if (jid !== game.host) return sock.sendMessage(sender, { text: 'Hanya Host yang bisa membatalkan.' });
                games.delete(sender); 
                await sock.sendMessage(sender, { text: '🛑 Game dibubarkan oleh Host.' });
            }
            return;
        }
    },

    prosesKata: async (sock, msg, sender, teks) => {
        const game = games.get(sender);
        if (!game || game.status !== 'playing') return;

        const jid = msg.key.participantPn || msg.key.participant || msg.key.remoteJid;
        const name = msg.pushName || jid.split('@')[0];
        const currentPlayerJid = game.players[game.turn];

        if (jid !== currentPlayerJid) return; 
        if (game.isProcessing) return;
        game.isProcessing = true;

        const kataBaru = teks.toLowerCase().trim();

        if (kataBaru.includes(' ') || !/^[a-z]+$/.test(kataBaru)) {
            await sock.sendMessage(sender, { text: `❌ @${jid.split('@')[0]}, hanya boleh *1 kata* huruf abjad!`, mentions: [jid] });
            game.isProcessing = false; return;
        }

        if (game.usedWords.includes(kataBaru)) {
            await sock.sendMessage(sender, { text: `❌ Kata *${kataBaru.toUpperCase()}* sudah dipakai!`, mentions: [jid] });
            game.isProcessing = false; return;
        }

        if (game.lastWord !== '') {
            const hurufTerakhir = game.lastWord.slice(-1).toLowerCase();
            const hurufAwal = kataBaru.charAt(0).toLowerCase();
            if (hurufAwal !== hurufTerakhir) {
                await sock.sendMessage(sender, { text: `❌ Salah! Awalan harus *${hurufTerakhir.toUpperCase()}*, kamu ngetik *${hurufAwal.toUpperCase()}*.`, mentions: [jid] });
                game.isProcessing = false; return;
            }
        }

        // VALID & DAPAT HADIAH (5 Koin, 2 XP)
        game.lastWord = kataBaru;
        game.usedWords.push(kataBaru);
        const reward = db.addReward(jid, name, 5, 2);
        
        game.turn = (game.turn + 1) % game.players.length;
        const nextPlayerJid = game.players[game.turn];
        const nextHuruf = kataBaru.slice(-1).toUpperCase();

        let pesan = `✅ *${kataBaru.toUpperCase()}* valid!\n+5 🪙 Koin | +2 ✨ XP\n\nGiliran berikutnya: @${nextPlayerJid.split('@')[0]}\nAwalan huruf: *${nextHuruf}*`;
        if (reward.naikLevel) pesan += `\n\n🎉 *@${jid.split('@')[0]} NAIK KE LEVEL ${reward.level}!*`;

        await sock.sendMessage(sender, { text: pesan, mentions: [jid, nextPlayerJid] });
        game.isProcessing = false;
    }
};
