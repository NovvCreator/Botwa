const games = new Map();
const db = require('../lib/database');

// BANK SOAL: Mapel (mtk/ipa/ips) & Tingkat (easy/medium/hard/expert)
const bankQuiz = [
    // ======== MATEMATIKA ========
    { mapel: 'mtk', level: '🟢 Easy', soal: 'Berapa hasil dari 15 + 27 - 10?', jawab: '32', koin: 15, xp: 10 },
    { mapel: 'mtk', level: '🟢 Easy', soal: 'Jika x + 5 = 12, berapakah nilai x?', jawab: '7', koin: 15, xp: 10 },
    { mapel: 'mtk', level: '🟡 Medium', soal: 'Sebuah persegi panjang memiliki panjang 12 cm dan lebar 8 cm. Berapa luasnya (cm2)?', jawab: '96', koin: 30, xp: 20 },
    { mapel: 'mtk', level: '🟡 Medium', soal: 'Berapa hasil dari 3/4 + 2/5?', jawab: '23/20', koin: 30, xp: 20 },
    { mapel: 'mtk', level: '🔴 Hard', soal: 'Sebuah segitiga siku-siku memiliki sisi tegak 6 cm dan 8 cm. Berapa panjang sisi miringnya?', jawab: '10', koin: 50, xp: 40 },
    { mapel: 'mtk', level: '🔴 Hard', soal: 'Jika 2x + 3y = 12 dan x = 3, berapakah nilai y?', jawab: '2', koin: 50, xp: 40 },
    { mapel: 'mtk', level: '💀 Expert', soal: 'Berapa sisa bagi (modulo) dari 2024 dibagi 5?', jawab: '4', koin: 100, xp: 80 },
    { mapel: 'mtk', level: '💀 Expert', soal: 'Berapakah bilangan prima ke-10?', jawab: '29', koin: 100, xp: 80 },

    // ======== IPA ========
    { mapel: 'ipa', level: '🟢 Easy', soal: 'Apa nama organ tubuh manusia yang berfungsi memompa darah?', jawab: 'jantung', koin: 15, xp: 10 },
    { mapel: 'ipa', level: '🟢 Easy', soal: 'Planet apa yang paling dekat dengan Matahari?', jawab: 'merkurius', koin: 15, xp: 10 },
    { mapel: 'ipa', level: '🟡 Medium', soal: 'Proses tumbuhan hijau membuat makanan dengan bantuan sinar matahari disebut?', jawab: 'fotosintesis', koin: 30, xp: 20 },
    { mapel: 'ipa', level: '🟡 Medium', soal: 'Apa nama zat gas yang dihirup manusia untuk bernapas?', jawab: 'oksigen', koin: 30, xp: 20 },
    { mapel: 'ipa', level: '🔴 Hard', soal: 'Hukum Newton yang menyatakan "Aksi sama dengan Reaksi" adalah Hukum Newton ke berapa?', jawab: '3', koin: 50, xp: 40 },
    { mapel: 'ipa', level: '🔴 Hard', soal: 'Apa simbol kimia untuk unsur Emas?', jawab: 'au', koin: 50, xp: 40 },
    { mapel: 'ipa', level: '💀 Expert', soal: 'Apa nama satuan SI untuk mengukur kuat arus listrik?', jawab: 'ampere', koin: 100, xp: 80 },
    { mapel: 'ipa', level: '💀 Expert', soal: 'Hewan yang bisa bertahan hidup di darat dan air disebut hewan?', jawab: 'amfibi', koin: 100, xp: 80 },

    // ======== IPS ========
    { mapel: 'ips', level: '🟢 Easy', soal: 'Apa nama ibu kota negara Indonesia?', jawab: 'jakarta', koin: 15, xp: 10 },
    { mapel: 'ips', level: '🟢 Easy', soal: 'Benua terbesar di dunia adalah benua?', jawab: 'asia', koin: 15, xp: 10 },
    { mapel: 'ips', level: '🟡 Medium', soal: 'Organisasi negara-negara Asia Tenggara disebut?', jawab: 'asean', koin: 30, xp: 20 },
    { mapel: 'ips', level: '🟡 Medium', soal: 'Selat yang memisahkan Pulau Jawa dan Pulau Sumatera adalah Selat?', jawab: 'sunda', koin: 30, xp: 20 },
    { mapel: 'ips', level: '🔴 Hard', soal: 'Siapa nama presiden pertama Republik Indonesia?', jawab: 'soekarno', koin: 50, xp: 40 },
    { mapel: 'ips', level: '🔴 Hard', soal: 'Garis khayal yang membagi bumi menjadi dua bagian (utara dan selatan) disebut garis?', jawab: 'khatulistiwa', koin: 50, xp: 40 },
    { mapel: 'ips', level: '💀 Expert', soal: 'Peristiwa jatuhnya harga saham secara drastis di Amerika tahun 1929 disebut?', jawab: 'depresi besar', koin: 100, xp: 80 },
    { mapel: 'ips', level: '💀 Expert', soal: 'Lembaga negara yang berwenang menguji undang-undang terhadap UUD adalah?', jawab: 'mahkamah konstitusi', koin: 100, xp: 80 }
];

module.exports = {
    name: 'quiz',
    aliases: ['q'],
    description: 'Kuis MTK, IPA, IPS (Easy-Expert)',
    games: games,
    
    handler: async (sock, msg, sender, args) => {
        const cmd = args.split(' ')[0].toLowerCase();

        // 1. LIHAT SKOR
        if (cmd === 'skor') {
            const game = games.get(sender);
            if (!game || game.skor.size === 0) return sock.sendMessage(sender, { text: 'Belum ada yang mencetak poin kuis di grup ini.' });
            let teks = '📊 *SKOR KUIS (Sesi Ini)* 📊\n';
            const sorted = Array.from(game.skor.entries()).sort((a, b) => b[1] - a[1]);
            sorted.forEach(([jid, poin], index) => { teks += `${index + 1}. @${jid.split('@')[0]} : *${poin} Poin*\n`; });
            await sock.sendMessage(sender, { text: teks, mentions: sorted.map(s => s[0]) });
            return;
        }

        // 2. NYERAH
        if (cmd === 'nyerah') {
            const game = games.get(sender);
            if (!game || !game.soal) return;
            await sock.sendMessage(sender, { text: `Kamu menyerah. Jawabannya adalah: *${game.soalData.jawab.toUpperCase()}*` });
            game.soal = null;
            game.soalData = null;
            return;
        }

        // 3. BUAT SOAL BARU (.quiz / .q / .quiz mtk / .quiz ipa / .quiz ips)
        let filterMapel = cmd;
        let soalDipilih;

        if (['mtk', 'ipa', 'ips'].includes(filterMapel)) {
            // Filter berdasarkan mapel
            const listMapel = bankQuiz.filter(q => q.mapel === filterMapel);
            soalDipilih = listMapel[Math.floor(Math.random() * listMapel.length)];
        } else {
            // Acak semua mapel
            soalDipilih = bankQuiz[Math.floor(Math.random() * bankQuiz.length)];
        }

        let game = games.get(sender) || { skor: new Map(), soal: null };
        game.soal = soalDipilih.jawab.toLowerCase();
        game.soalData = soalDipilih;
        games.set(sender, game);

        const namaMapel = soalDipilih.mapel.toUpperCase();
        const emojiMapel = soalDipilih.mapel === 'mtk' ? '📐' : (soalDipilih.mapel === 'ipa' ? '🔬' : '🌍');

        await sock.sendMessage(sender, { 
            text: `${emojiMapel} *KUIS ${namaMapel}* ${emojiMapel}\n` +
                  `Tingkat: *${soalDipilih.level}*\n\n` +
                  `Soal: _${soalDipilih.soal}_\n\n` +
                  `🎁 Hadiah: ${soalDipilih.koin} Koin & ${soalDipilih.xp} XP\n` +
                  `*_Ketik jawabanmu langsung di grup!_*` 
        });
    },

    // Fungsi ini dipanggil otomatis dari index.js
    prosesJawaban: async (sock, msg, sender, teks) => {
        const game = games.get(sender);
        if (!game || !game.soal || !game.soalData) return; 

        const jid = msg.key.participantPn || msg.key.participant || msg.key.remoteJid;
        const name = msg.pushName || jid.split('@')[0];
        
        // Bersihkan inputan (huruf kecil, hilangkan spasi/tanda baca)
        const jawabanUser = teks.toLowerCase().replace(/[^a-z0-9]/g, '');
        const jawabanBenar = game.soal.replace(/[^a-z0-9]/g, '');

        if (jawabanUser === jawabanBenar) {
            const poinSekarang = game.skor.get(jid) || 0;
            game.skor.set(jid, poinSekarang + 1);
            
            const rewardKoin = game.soalData.koin;
            const rewardXp = game.soalData.xp;
            const reward = db.addReward(jid, name, rewardKoin, rewardXp);
            
            let pesan = `✅ *BENAR!* Jawabannya memang *${game.soalData.jawab.toUpperCase()}*.\n\n` +
                         `+${rewardKoin} 🪙 Koin\n` +
                         `+${rewardXp} ✨ XP\n\n` +
                         `Total Koinmu: *${reward.coins}*`;
            
            if (reward.naikLevel) pesan += `\n\n🎉 *LEVEL UP!* Kamu sekarang Level *${reward.level}*!`;

            await sock.sendMessage(sender, { text: pesan });
            
            game.soal = null; 
            game.soalData = null;
        }
    }
};
