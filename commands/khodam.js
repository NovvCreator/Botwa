function hitungHash(teks) {
    let hash = 0;
    for (let i = 0; i < teks.length; i++) {
        hash = (hash << 5) - hash + teks.charCodeAt(i);
        hash |= 0; 
    }
    return Math.abs(hash);
}

const daftarKhodam = [
    'Kucing Oren (Suka mengeong tengah malam)', 'Sandal Jepit (Setia tapi sering hilang)',
    'Wifi Lemot (Bikin emosi tapi bikin rindu)', 'Pocong Lembur (Suka datang pas deadline)',
    'Tuyul Rebahan (Ahli mager dan tidur)', 'Bebek Guling (Jalan pelan tapi rewel)',
    'Kipas Angin Rusak (Hidupnya cuma muter-muter gak jelas)', 'Bakso Urat (Keras di luar, lembut di dalam)',
    'Cicak Ekor Dua (Suka memantau dari langit-langit)', 'Kunti Boleh (Cantik tapi bikin merinding)',
    'Bunglon (Suka berubah-ubah sikap)', 'Tomat Busuk (Suka jadi bahan lelucon)',
    'Nasi Padang (Porsinya banyak, bikin kenyang)', 'Kabel Data (Sering bikin korslet emosi)',
    'Semut Rangrang (Kecil-kecil tapi gigitannya sakit)', 'Batu Akik (Sok tua dan misterius)',
    'Kue Putu (Sering menghilang kalau ditiup)', 'Kucing Kampung (Preman pasar yang santai)',
    'Kentang Goreng (Bikin nagih tapi bikin gendut)', 'Pintu Geser (Suka ngambek kalau dibuka)',
    'Monyet Ngambek (Gampang tersinggung)', 'Cakwe (Kering di luar, kosong di dalam)',
    'Kolor Melar (Santai dan apa adanya)', 'Ban Bocor (Bikin jalanan jadi berhenti)',
    'Kardus Bekas (Ringan, gampang dibuang)', 'Sendok Gosong (Hitam tapi berguna)'
];

const daftarAura = [
    'Merah Menyala (Penuh gairah tapi gampang emosi)', 'Biru Tosca (Tenang tapi suka overthinking)',
    'Hitam Legam (Misterius dan penyendiri)', 'Emas Berkilau (Sok kaya di depan teman)',
    'Pelangi (Suka gonta-ganti gebetan)', 'Hijau Lumut (Asri, wangi daun pandan)',
    'Putih Bersih (Sok suci, padahal... )', 'Ungu Neon (Vibes anak senja)',
    'Abu-Abu (Netral, gak punya pendirian)', 'Pink Jambu (Manis tapi bikin sakit gigi)'
];

const daftarKekuatan = [
    'Bisa nahan ngantuk pas jam pelajaran', 'Bisa baca chat tanpa ketahuan (stalking level max)',
    'Kebal terhadap gombalan murahan', 'Bisa menghilang saat disuruh bantu kerja bakti',
    'Anti gabut saat kuota habis', 'Bisa menahan lapar demi beli skin game',
    'Pintar bikin alasan saat telat masuk', 'Selalu menang debat sama emak',
    'Bisa mendeteksi mantan lewat jauh', 'Sultan rebahan sejati'
];

const daftarKelemahan = [
    'Gak bisa move on dari mantan', 'Suka ghibah tapi ketahuan',
    'Matahin kuota teman', 'Takut sama cicak di dinding',
    'Gampang baper kalau di-read doang', 'Selalu lupa naruh remote TV',
    'Gak bisa nolak kalau ditraktir', 'Keringetan pas presentasi',
    'Suka ngomong sendiri di kamar mandi', 'Gampang tertipu sama diskon 50%'
];

module.exports = {
    name: 'khodam',
    aliases: ['cek', 'cekkhodam'],
    description: 'Cek khodam pendampingmu secara detail',
    handler: async (sock, msg, sender, args) => {
        const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
        const mentioned = msg.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
        
        let target = args;

        if (mentioned.length > 0) {
            target = mentioned[0].split('@')[0]; 
        } else if (quoted && !args) {
            target = msg.message.extendedTextMessage.contextInfo.participant.split('@')[0];
        }

        if (!target || !target.trim()) {
            await sock.sendMessage(sender, { text: 'Siapa yang mau dicek khodamnya?\nContoh: .cek budi\nAtau tag/reply orangnya langsung.' });
            return;
        }

        let targetBersih = target.replace(/@/g, '').trim();
        let namaTampil = targetBersih.charAt(0).toUpperCase() + targetBersih.slice(1);
        
        // Menggunakan salt (tambahan kata) agar hasil tiap kategori berbeda-beda
        const hashDasar = hitungHash(targetBersih.toLowerCase());
        
        const khodam = daftarKhodam[hashDasar % daftarKhodam.length];
        const aura = daftarAura[(hashDasar + 1) % daftarAura.length];
        const kekuatan = daftarKekuatan[(hashDasar + 2) % daftarKekuatan.length];
        const kelemahan = daftarKelemahan[(hashDasar + 3) % daftarKelemahan.length];
        const bahaya = (hashDasar % 100) + 1;

        let statusBahaya;
        if (bahaya <= 30) statusBahaya = 'Aman (Bisa diajak nongkrong)';
        else if (bahaya <= 70) statusBahaya = 'Waspada (Suka nyolong sendok)';
        else if (bahaya <= 90) statusBahaya = 'Bahaya (Bisa bikin patah hati)';
        else statusBahaya = 'SANGAT BERBAHAYA (Jangan dideketin)';

        const teksBalasan = 
`🔮 *SERTIFIKAT KEPEMILIKAN KHODAM* 🔮
──────────────────────────────
👤 *Nama*      : ${namaTampil}
🦹 *Khodam*    : ${khodam}
🎨 *Warna Aura*: ${aura}
✨ *Kekuatan*  : ${kekuatan}
💔 *Kelemahan* : ${kelemahan}
⚠️ *Bahaya*    : ${bahaya}% (${statusBahaya})
──────────────────────────────
_Khodam ini bersifat mistis dan tidak bisa ditawar. Simpan sertifikat ini baik-baik._`;

        await sock.sendMessage(sender, { text: teksBalasan });
    }
};
