function hitungHash(teks) {
    let hash = 0;
    for (let i = 0; i < teks.length; i++) {
        hash = (hash << 5) - hash + teks.charCodeAt(i);
        hash |= 0; 
    }
    return Math.abs(hash);
}

const greenFlags = [
    'Saling support hobi masing-masing',
    'Sama-sama suka traktir makanan',
    'Kalau chat dibalas cepat (gak pake lama)',
    'Saling ngerti kapan harus kasih ruang',
    'Sama-sama gak suka drama (anti baperan)',
    'Sering kasih pujian tulus tanpa diminta',
    'Selalu inget tanggal-tanggal penting',
    'Bisa diajak diskusi hal receh sampai serius'
];

const redFlags = [
    'Suka ngambek kalau telat dibalas 1 menit',
    'Masih stalking mantan di media sosial',
    'Suka pamer barang baru tapi gak pernah traktir',
    'Kalau debat selalu merasa paling benar',
    'Suka baca chat tapi gak dibalas (read doang)',
    'Terlalu dekat dengan "teman lawan jenis"',
    'Suka bikin janji tapi sering dibatalin',
    'Gak pernah mau minta maaf duluan'
];

const skenarioKencan = [
    'Nonton bioskop, tapi yang cowok malah ketiduran.',
    'Makan bakso pinggir jalan, berantem gara-gara kuahnya kececer.',
    'Jalan-jalan ke mall, ujung-ujungnya cuma window shopping.',
    'Nongkrong di coffee shop, tapi fotoin minuman 30 menit dulu.',
    'Main ke pantai, pulang-pulang kulit jadi item gosong.',
    'Nonton konser, tapi malah sibuk rekam HP masing-masing.',
    'Makan di restoran mahal, bayarnya pakai split bill.',
    'Jalan santai di taman, tapi digigit nyamuk sebadan.'
];

module.exports = {
    name: 'ship',
    aliases: ['jodoh', 'cekjodoh'],
    description: 'Jodohkan 2 orang secara detail (contoh: .ship budi ani)',
    handler: async (sock, msg, sender, args) => {
        const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
        const mentioned = msg.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
        
        let nama1, nama2;

        // LOGIKA 1: Jika nge-tag 2 orang (misal: .ship @Budi @Ani)
        if (mentioned.length >= 2) {
            nama1 = mentioned[0].split('@')[0];
            nama2 = mentioned[1].split('@')[0];
        } 
        // LOGIKA 2: Jika nge-tag 1 orang dan ada teks (misal: .ship @Budi Ani)
        else if (mentioned.length === 1 && args) {
            nama1 = mentioned[0].split('@')[0];
            nama2 = args.replace(/@/g, '').trim();
        }
        // LOGIKA 3: Jika reply chat orang, lalu ketik .ship Namamu
        else if (quoted && args) {
            nama1 = msg.message.extendedTextMessage.contextInfo.participant.split('@')[0];
            nama2 = args.replace(/@/g, '').trim();
        }
        // LOGIKA 4: Ketik manual (misal: .ship budi ani)
        else if (args) {
            const parts = args.split(/\s+/).filter(p => p.length > 0);
            if (parts.length < 2) {
                await sock.sendMessage(sender, { text: 'Minimal masukkan 2 nama. Contoh: .ship budi ani' });
                return;
            }
            nama1 = parts[0].replace(/@/g, '');
            nama2 = parts[1].replace(/@/g, '');
        } 
        else {
            await sock.sendMessage(sender, { text: 'Format: .ship Nama1 Nama2\nAtau tag mereka: .ship @Budi @Ani' });
            return;
        }

        // Kapitalisasi nama agar rapi
        nama1 = nama1.charAt(0).toUpperCase() + nama1.slice(1);
        nama2 = nama2.charAt(0).toUpperCase() + nama2.slice(1);

        // Hitung Hash (Urutkan alfabetis agar konsisten)
        const gabung = [nama1.toLowerCase(), nama2.toLowerCase()].sort().join('');
        const hashDasar = hitungHash(gabung);
        
        // Persentase & Bar
        const persen = hashDasar % 101;
        const blokPenuh = Math.floor(persen / 10);
        const bar = '█'.repeat(blokPenuh) + '░'.repeat(10 - blokPenuh);

        // Tentukan Status
        let status;
        if (persen <= 20) status = 'Musuh bebuyutan 😈 (Jangan dijodohkan)';
        else if (persen <= 40) status = 'Teman biasa 😐 (Cuma numpang kenal)';
        else if (persen <= 60) status = 'Lumayan cocok 🙂 (Bisa dicoba tapi waspada)';
        else if (persen <= 80) status = 'Gebetan nih 😍 (Buruan confess!)';
        else if (persen <= 95) status = 'Jodoh banget 💖 (Siapin mahar)';
        else status = 'Pasangan suami istri 👩‍❤️‍👨 (Kapan nikahnya?)';

        // Ambil atribut tambahan dengan salt (offset) berbeda
        const greenFlag = greenFlags[(hashDasar + 1) % greenFlags.length];
        const redFlag = redFlags[(hashDasar + 2) % redFlags.length];
        const skenario = skenarioKencan[(hashDasar + 3) % skenarioKencan.length];

        // Bikin Nama Ship (Gabungan nama)
        const potong1 = Math.ceil(nama1.length / 2);
        const potong2 = Math.floor(nama2.length / 2);
        const shipName = nama1.slice(0, potong1) + nama2.slice(potong2);

        const balasan = 
`💘 *LOVE COMPATIBILITY REPORT* 💘
──────────────────────────────
👤 Pihak 1 : ${nama1}
👤 Pihak 2 : ${nama2}
🏷️ Ship Name: *${shipName.toUpperCase()}*

❤️ *Kecocokan* : *${persen}%*
[${bar}]

📝 *Status* : ${status}
🌹 *Green Flag* : ${greenFlag}
🚩 *Red Flag* : ${redFlag}
🍿 *Skenario Kencan* : ${skenario}
──────────────────────────────
_Bot tidak bertanggung jawab jika kalian putus atau berantem._`;

        await sock.sendMessage(sender, { text: balasan });
    }
};
