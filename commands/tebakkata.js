const games = new Map();
const db = require('../lib/database');

// BANK SOAL: SEMUA TINGKAT SULIT
const bankSoal = [
    // === SAINS & BIOLOGI ===
    { kata: 'mitokondria', clue: 'Organel sel yang dikenal sebagai "the powerhouse of the cell" karena menghasilkan energi.', koin: 50, xp: 30 },
    { kata: 'osmosis', clue: 'Proses perpindahan molekul air dari konsentrasi rendah ke tinggi melalui membran semipermeabel.', koin: 50, xp: 30 },
    { kata: 'fotosintesis', clue: 'Proses tumbuhan membuat makanan dari sinar matahari dan karbon dioksida.', koin: 50, xp: 30 },
    { kata: 'klorofil', clue: 'Pigmen yang memberi warna hijau pada daun dan berperan dalam fotosintesis.', koin: 50, xp: 30 },
    { kata: 'transpirasi', clue: 'Proses penguapan air dari permukaan daun tumbuhan.', koin: 50, xp: 30 },
    { kata: 'katalis', clue: 'Zat yang mempercepat laju reaksi kimia tanpa ikut bereaksi.', koin: 50, xp: 30 },
    { kata: 'meteorologi', clue: 'Ilmu yang mempelajari tentang cuaca dan iklim.', koin: 50, xp: 30 },
    { kata: 'seismograf', clue: 'Alat yang digunakan untuk mencatat getaran atau gempa bumi.', koin: 50, xp: 30 },
    { kata: 'dekomposer', clue: 'Organisme yang berperan menguraikan sisa-sisa makhluk hidup menjadi zat hara.', koin: 50, xp: 30 },
    { kata: 'gravitasi', clue: 'Gaya tarik bumi yang membuat apel jatuh ke bawah, bukan ke atas.', koin: 50, xp: 30 },
    { kata: 'fisika', clue: 'Ilmu yang mempelajari sifat dan gejala pada benda-benda di alam.', koin: 50, xp: 30 },
    { kata: 'h2so4', clue: 'Rumus kimia untuk senyawa asam sulfat.', koin: 50, xp: 30 },
    { kata: 'elektrolit', clue: 'Sebutan untuk cairan yang dapat menghantarkan listrik dengan baik (contoh: larutan garam).', koin: 50, xp: 30 },
    { kata: 'termodinamika', clue: 'Kaidah yang menyatakan bahwa energi tidak dapat diciptakan dan tidak dapat dimusnahkan.', koin: 50, xp: 30 },
    { kata: 'bigbang', clue: 'Teori yang menyatakan alam semesta berasal dari ledakan dahsyat.', koin: 50, xp: 30 },

    // === MATEMATIKA & LOGIKA ===
    { kata: 'prima', clue: 'Bilangan asli yang hanya memiliki dua faktor, yaitu 1 dan bilangan itu sendiri.', koin: 50, xp: 30 },
    { kata: 'faktorial', clue: 'Operasi matematika yang dilambangkan dengan tanda seru (!), misal 5! = 120.', koin: 50, xp: 30 },
    { kata: 'phytagoras', clue: 'Nama teori matematika untuk mencari sisi miring segitiga siku-siku (a2 + b2 = c2).', koin: 50, xp: 30 },
    { kata: 'logaritma', clue: 'Operasi matematika yang merupakan kebalikan dari eksponen atau pemangkatan.', koin: 50, xp: 30 },
    { kata: 'aljabar', clue: 'Cabang matematika yang menggunakan huruf (variabel) untuk mewakili angka.', koin: 50, xp: 30 },
    { kata: 'modulo', clue: 'Operasi matematika untuk mencari sisa hasil bagi (biasa dilambangkan dengan %).', koin: 50, xp: 30 },
    { kata: 'statistika', clue: 'Ilmu yang mempelajari cara mengumpulkan, menganalisis, dan menyajikan data.', koin: 50, xp: 30 },
    { kata: 'geometri', clue: 'Cabang matematika yang membahas tentang bentuk, ukuran, dan sifat ruang.', koin: 50, xp: 30 },
    { kata: 'kalkulus', clue: 'Cabang matematika yang mempelajari tentang limit, turunan, dan integral.', koin: 50, xp: 30 },
    
    // === SEJARAH & IPS ===
    { kata: 'paleolitikum', clue: 'Zaman prasejarah ketika manusia menggunakan alat dari batu yang masih kasar.', koin: 50, xp: 30 },
    { kata: 'soekarno', clue: 'Bapak Proklamator Indonesia bersama Mohammad Hatta.', koin: 50, xp: 30 },
    { kata: 'dpr', clue: 'Lembaga negara yang memiliki wewenang membentuk undang-undang.', koin: 50, xp: 30 },
    { kata: 'abrasi', clue: 'Peristiwa pengikisan daratan oleh gelombang air laut.', koin: 50, xp: 30 },
    { kata: 'renaisans', clue: 'Gerakan budaya dan intelektual di Eropa abad ke-14 yang menandai transisi ke zaman modern.', koin: 50, xp: 30 },
    { kata: 'asean', clue: 'Organisasi kerja sama negara-negara di Asia Tenggara.', koin: 50, xp: 30 },
    { kata: 'khatulistiwa', clue: 'Garis khayal yang membagi bumi menjadi dua bagian (utara dan selatan).', koin: 50, xp: 30 },
    { kata: 'vulkanologi', clue: 'Ilmu yang mempelajari tentang gunung berapi dan letusannya.', koin: 50, xp: 30 },
    { kata: 'arkeolog', clue: 'Profesi yang meneliti fosil dan peninggalan kuno dengan cara menggali.', koin: 50, xp: 30 },
    { kata: 'inflasi', clue: 'Keadaan di mana harga barang dan jasa secara umum terus-menerus naik.', koin: 50, xp: 30 }
];

module.exports = {
    name: 'tebakkata',
    aliases: ['tk'],
    description: 'Game detektif tebak kata tingkat dewa',
    games: games,
    
    handler: async (sock, msg, sender, args) => {
        const cmd = args.split(' ')[0].toLowerCase();

        // 1. MULAI SOAL BARU
        if (!cmd || cmd === 'mulai') {
            const soal = bankSoal[Math.floor(Math.random() * bankSoal.length)];
            let game = games.get(sender) || { skor: new Map(), soal: null };
            
            game.soal = soal.kata;
            game.soalData = soal; 
            games.set(sender, game);

            await sock.sendMessage(sender, { 
                text: `🕵️ *DETEKTIF KATA: MODE SULIT* 🕵️\n\n` +
                      `Clue: _"${soal.clue}"_\n\n` +
                      `🎁 Hadiah: ${soal.koin} Koin & ${soal.xp} XP\n` +
                      `*_Siapa yang berani menantang? Ketik jawabannya di grup!_*` 
            });
            return;
        }

        // 2. LIHAT SKOR SESI INI
        if (cmd === 'skor') {
            const game = games.get(sender);
            if (!game || game.skor.size === 0) return sock.sendMessage(sender, { text: 'Belum ada yang mencetak poin di grup ini.' });
            let teks = '📊 *SKOR DETEKTIF (Sesi Ini)* 📊\n';
            const sorted = Array.from(game.skor.entries()).sort((a, b) => b[1] - a[1]);
            sorted.forEach(([jid, poin], index) => { teks += `${index + 1}. @${jid.split('@')[0]} : *${poin} Poin*\n`; });
            await sock.sendMessage(sender, { text: teks, mentions: sorted.map(s => s[0]) });
            return;
        }

        // 3. NYERAH
        if (cmd === 'nyerah') {
            const game = games.get(sender);
            if (!game || !game.soal) return;
            await sock.sendMessage(sender, { text: `Kamu menyerah. Jawabannya adalah: *${game.soal.toUpperCase()}*` });
            game.soal = null;
            game.soalData = null;
            return;
        }
    },

    // Dipanggil dari index.js
    prosesJawaban: async (sock, msg, sender, teks) => {
        const game = games.get(sender);
        if (!game || !game.soal || !game.soalData) return; 

        const jid = msg.key.participantPn || msg.key.participant || msg.key.remoteJid;
        const name = msg.pushName || jid.split('@')[0];
        
        // Bersihkan inputan dari spasi & tanda baca (anti typo)
        const jawabanUser = teks.toLowerCase().replace(/[^a-z0-9]/g, ''); 
        const jawabanBenar = game.soal.toLowerCase().replace(/[^a-z0-9]/g, '');

        if (jawabanUser === jawabanBenar) {
            // Catat skor sesi
            const poinSekarang = game.skor.get(jid) || 0;
            game.skor.set(jid, poinSekarang + 1);
            
            // AMBIL HADIAH
            const rewardKoin = game.soalData.koin;
            const rewardXp = game.soalData.xp;
            const reward = db.addReward(jid, name, rewardKoin, rewardXp);
            
            let pesan = `✅ *BENAR!* Jawabannya memang *${game.soalData.kata.toUpperCase()}*.\n\n` +
                         `+${rewardKoin} 🪙 Koin\n` +
                         `+${rewardXp} ✨ XP\n\n` +
                         `Total Koinmu: *${reward.coins}*`;
            
            if (reward.naikLevel) pesan += `\n\n🎉 *LEVEL UP!* Kamu sekarang Level *${reward.level}*!`;

            await sock.sendMessage(sender, { text: pesan });
            
            // Hapus soal agar tidak bisa dijawab 2x
            game.soal = null; 
            game.soalData = null;
        }
    }
};
