function hitungPersen(teks) {
    let hash = 0;
    for (let i = 0; i < teks.length; i++) {
        hash = (hash << 5) - hash + teks.charCodeAt(i);
        hash |= 0; 
    }
    return Math.abs(hash) % 101; 
}

module.exports = {
    name: 'rate',
    aliases: ['nilai'],
    description: 'Nilai sesuatu (contoh: .rate muka budi)',
    handler: async (sock, msg, sender, args) => {
        // Cek apakah user me-reply pesan orang lain
        const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
        const mentioned = msg.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
        
        let target = args;

        // Jika nge-tag orang (misal: .rate @Budi)
        if (mentioned.length > 0) {
            target = mentioned[0].split('@')[0]; 
        } 
        // Jika me-reply pesan (misal: reply chat Budi, lalu ketik .rate)
        else if (quoted && !args) {
            target = msg.message.extendedTextMessage.contextInfo.participant.split('@')[0];
        }

        if (!target || !target.trim()) {
            await sock.sendMessage(sender, { text: 'Mau nilai apa? Ketik: .rate kegantengan saya\nAtau tag/reply orangnya langsung.' });
            return;
        }

        const persen = hitungPersen(target.toLowerCase());
        let status, emoji;

        if (persen <= 20) { status = 'Gak ada harapan. Pasrah aja.'; emoji = '💀'; }
        else if (persen <= 40) { status = 'B aja. Seperti air putih.'; emoji = '😐'; }
        else if (persen <= 60) { status = 'Lumayan. Tapi jangan GR.'; emoji = '🙂'; }
        else if (persen <= 80) { status = 'Bagus kok. Pede dikit gapapa.'; emoji = '😎'; }
        else if (persen <= 99) { status = 'Wah, langka ini. Jaga baik-baik.'; emoji = '🔥'; }
        else { status = 'SEMPURNA! Ini pasti settingan.'; emoji = '👑'; }

        const blokPenuh = Math.floor(persen / 10);
        const bar = '█'.repeat(blokPenuh) + '░'.repeat(10 - blokPenuh);

        await sock.sendMessage(sender, { 
            text: `📊 *PENILAIAN*\n\nTarget: _${target}_\nRating: *${persen}%* ${emoji}\n[${bar}]\n\n_Keterangan: ${status}_` 
        });
    }
};
