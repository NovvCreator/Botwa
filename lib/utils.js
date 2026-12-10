function jamSekarang() {
    return new Date().toLocaleString('id-ID', {
        timeZone: 'Asia/Jakarta',
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
    }) + ' WIB';
}

function menuTeks(daftarPerintah, kategori) {
    // KAMUS PENJELASAN LENGKAP
    const infoPerintah = {
        // RPG
        'profil': { cat: 'rpg', desc: 'Lihat kartu profil, level, dan koinmu.', format: '.profil' },
        'daily': { cat: 'rpg', desc: 'Klaim koin gratis setiap hari.', format: '.daily' },
        'top': { cat: 'rpg', desc: 'Lihat peringkat pemain terkaya di grup.', format: '.top' },
        
        // GAME
        'tebak': { cat: 'game', desc: 'Game tebak angka 1-100.', format: '.tebak' },
        'nyerah': { cat: 'game', desc: 'Menyerah dari game tebak/kuis.', format: '.nyerah' },
        'sambung': { cat: 'game', desc: 'Main sambung kata berantai (Turn-based).', format: '.sambung buat / join / mulai' },
        'tk': { cat: 'game', desc: 'Detektif tebak kata dari petunjuk (Mode Sulit).', format: '.tk' },
        'quiz': { cat: 'game', desc: 'Kuis MTK/IPA/IPS (Bisa spesifik mapel).', format: '.quiz / .q mtk / .q ipa' },
        'mafia': { cat: 'game', desc: 'Main Werewolf/Mafia. Butuh DM ke bot.', format: '.mafia buat / join / mulai' },
        'truth': { cat: 'game', desc: 'Pertanyaan Truth (jujur) secara acak.', format: '.truth' },
        
        // HIBURAN
        'ship': { cat: 'hiburan', desc: 'Cek kecocokan jodoh 2 orang.', format: '.ship budi ani' },
        'rate': { cat: 'hiburan', desc: 'Beri rating sesuatu (bisa tag/reply).', format: '.rate muka budi' },
        'cek': { cat: 'hiburan', desc: 'Cek khodam pendampingmu.', format: '.cek budi' },
        'pilih': { cat: 'hiburan', desc: 'Biar bot yang milih pilihanmu.', format: '.pilih mie, nasi' },
        'siapakah': { cat: 'hiburan', desc: 'Tunjuk orang acak di grup.', format: '.siapakah yang paling bucin' },
        'fakta': { cat: 'hiburan', desc: 'Fakta unik dan receh.', format: '.fakta' },
        'quote': { cat: 'hiburan', desc: 'Kata-kata mutiara/motivasi.', format: '.quote' },
        'halo': { cat: 'hiburan', desc: 'Sapa bot.', format: '.halo' },
        
        // TOOLS
        'stiker': { cat: 'tools', desc: 'Ubah gambar/video jadi stiker.', format: 'Reply media + .stiker' },
        'brat': { cat: 'tools', desc: 'Bikin gambar estetik ala Brat.', format: '.brat pink halo' },
        'jam': { cat: 'tools', desc: 'Cek waktu sekarang (WIB).', format: '.jam' },
        'hitung': { cat: 'tools', desc: 'Kalkulator sotoy.', format: '.hitung 5000*3' }
    };

    const iconCat = { rpg: '💰', game: '🎮', hiburan: '🎲', tools: '🛠️' };
    const namaCat = { rpg: 'SISTEM RPG & EKONOMI', game: 'GAME & KUIS', hiburan: 'HIBURAN & SOSIAL', tools: 'ALAT & GAMBAR' };

    // JIKA TIDAK ADA KATEGORI (MENU UTAMA)
    if (!kategori) {
        let teks = '╭───「 *PUSAT BANTUAN BOT* 」───\n';
        teks += '│ Selamat datang! Silakan pilih kategori menu:\n│ \n';
        teks += '│ 💰 *.menu rpg*\n│    Sistem Level, Koin, dan Daily\n│ \n';
        teks += '│ 🎮 *.menu game*\n│    Game tebak, kuis, mafia, dll\n│ \n';
        teks += '│ 🎲 *.menu hiburan*\n│    Ship, rate, khodam, receh\n│ \n';
        teks += '│ 🛠️ *.menu tools*\n│    Stiker, brat, kalkulator\n│ \n';
        teks += '│ 📖 *Cara Pakai:*\n';
        teks += '│ Di Grup: Awali dengan titik (.) atau seru (!)\n';
        teks += '│ Di Pribadi (DM): Langsung ketik perintahnya\n';
        teks += '╰───────────────────────\n';
        teks += '_Ketik contoh: .menu game_';
        return teks;
    }

    // JIKA ADA KATEGORI (MISAL: .menu game)
    if (!namaCat[kategori]) return 'Kategori tidak ditemukan. Pilih: rpg, game, hiburan, tools.';

    let teks = `╭───「 ${iconCat[kategori]} *MENU ${namaCat[kategori]}* 」───\n`;
    
    const perintahKategori = daftarPerintah.filter(cmd => infoPerintah[cmd.name]?.cat === kategori);

    if (perintahKategori.length === 0) {
        teks += '│ _Belum ada perintah di kategori ini._\n';
    } else {
        for (const cmd of perintahKategori) {
            const info = infoPerintah[cmd.name];
            teks += `│ ▸ *${info.format}*\n`;
            teks += `│   ${info.desc}\n│ \n`;
        }
    }

    teks += '╰───────────────────────\n';
    teks += `_Ketik .menu untuk kembali ke menu utama._`;
    return teks;
}

function ffmpegReady() {
    try {
        require('child_process').execSync('ffmpeg -version', { stdio: 'ignore' });
        return true;
    } catch (e) { return false; }
}

async function bufferToSticker(buffer, isVideo = false) {
    const { execSync } = require('child_process');
    const fs = require('fs');
    const path = require('path');
    const os = require('os');
    const stamp = Date.now();
    const tmpIn = path.join(os.tmpdir(), 'in_' + stamp + (isVideo ? '.mp4' : '.png'));
    const tmpOut = path.join(os.tmpdir(), 'out_' + stamp + '.webp');
    
    fs.writeFileSync(tmpIn, buffer);
    try {
        const vf = 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000';
        if (isVideo) {
            execSync(`ffmpeg -y -loglevel error -i "${tmpIn}" -t 10 -vf "${vf},fps=10" -c:v libwebp -lossless 0 -q:v 50 -loop 0 -an "${tmpOut}"`);
        } else {
            execSync(`ffmpeg -y -loglevel error -i "${tmpIn}" -vf "${vf}" -c:v libwebp -quality 80 "${tmpOut}"`);
        }
        return fs.readFileSync(tmpOut);
    } finally {
        try { fs.unlinkSync(tmpIn); } catch (e) {}
        try { fs.unlinkSync(tmpOut); } catch (e) {}
    }
}

module.exports = { jamSekarang, menuTeks, ffmpegReady, bufferToSticker };
