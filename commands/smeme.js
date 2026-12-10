const { downloadMediaMessage } = require('@whiskeysockets/baileys');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

module.exports = {
    name: 'smeme',
    aliases: ['memestiker', 'stikermeme'],
    description: 'Buat meme dari stiker/gambar (reply gambar, ketik .smeme atas | bawah)',
    handler: async (sock, msg, sender, args) => {
        const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
        
        // 1. Validasi: Harus me-reply gambar atau stiker
        if (!quoted || (!quoted.imageMessage && !quoted.stickerMessage)) {
            await sock.sendMessage(sender, { text: 'Cara pakai: Reply sebuah gambar atau stiker, lalu ketik\n.smeme Teks Atas | Teks Bawah' });
            return;
        }

        // 2. Validasi: Harus ada teks
        if (!args || !args.includes('|')) {
            await sock.sendMessage(sender, { text: 'Format salah! Gunakan tanda "|" untuk memisahkan teks atas dan bawah.\nContoh: .smeme Ketika | Kamu Salah Paham' });
            return;
        }

        // Pisahkan teks atas dan bawah
        const [teksAtas, teksBawah] = args.split('|').map(t => t.trim());

        const stamp = Date.now();
        const tmpIn = path.join(os.tmpdir(), 'smeme_in_' + stamp + '.png');
        const tmpOut = path.join(os.tmpdir(), 'smeme_out_' + stamp + '.webp');
        
        // File teks sementara untuk menghindari masalah karakter khusus di ffmpeg
        const fileAtas = path.join(os.tmpdir(), 'smeme_atas_' + stamp + '.txt');
        const fileBawah = path.join(os.tmpdir(), 'smeme_bawah_' + stamp + '.txt');

        try {
            // Unduh gambar/stiker yang di-reply
            const buffer = await downloadMediaMessage({ message: quoted, key: msg.key }, 'buffer', {});
            fs.writeFileSync(tmpIn, buffer);

            // Tulis teks ke file sementara
            fs.writeFileSync(fileAtas, teksAtas || '');
            fs.writeFileSync(fileBawah, teksBawah || '');

            const fontFile = path.join(__dirname, '..', 'font.ttf');
            
            // Filter ffmpeg: Resize ke 512x512, lalu tempel teks atas dan bawah
            // Menggunakan borderw dan bordercolor agar teks tetap terbaca di background apapun
            let filter = 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000';
            
            if (teksAtas) {
                filter += `,drawtext=textfile='${fileAtas}':fontfile='${fontFile}':fontsize=40:fontcolor=white:borderw=3:bordercolor=black:x=(w-text_w)/2:y=20`;
            }
            if (teksBawah) {
                filter += `,drawtext=textfile='${fileBawah}':fontfile='${fontFile}':fontsize=40:fontcolor=white:borderw=3:bordercolor=black:x=(w-text_w)/2:y=h-text_h-20`;
            }

            // Jalankan ffmpeg
            execFileSync('ffmpeg', [
                '-y', '-loglevel', 'error',
                '-i', tmpIn,
                '-vf', filter,
                '-c:v', 'libwebp', '-quality', '80',
                tmpOut
            ]);

            const webpBuffer = fs.readFileSync(tmpOut);
            await sock.sendMessage(sender, { sticker: webpBuffer });

        } catch (e) {
            console.error(e);
            await sock.sendMessage(sender, { text: 'Gagal membuat meme: ' + e.message });
        } finally {
            // Bersihkan semua file sementara
            [tmpIn, tmpOut, fileAtas, fileBawah].forEach(f => {
                try { if (fs.existsSync(f)) fs.unlinkSync(f); } catch (err) {}
            });
        }
    }
};
