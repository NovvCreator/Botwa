const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

function buatBrat(teks, warnaHex) {
    const stamp = Date.now();
    const txtFile = path.join(os.tmpdir(), 'brat_' + stamp + '.txt');
    const outFile = path.join(os.tmpdir(), 'brat_' + stamp + '.png');

    let fontSize, maxChars;
    if (teks.length <= 10) { fontSize = 120; maxChars = 10; }
    else if (teks.length <= 25) { fontSize = 90; maxChars = 14; }
    else if (teks.length <= 50) { fontSize = 70; maxChars = 18; }
    else if (teks.length <= 100) { fontSize = 50; maxChars = 24; }
    else { fontSize = 40; maxChars = 30; }

    const words = teks.split(/\s+/);
    const lines = [];
    let current = '';
    for (const word of words) {
        const calon = (current + ' ' + word).trim();
        if (calon.length > maxChars && current) {
            lines.push(current); current = word;
        } else { current = calon; }
    }
    if (current) lines.push(current);
    fs.writeFileSync(txtFile, lines.join('\n'));
    
    // Deteksi warna terang agar teksnya jadi hitam, kalau gelap teksnya putih
    const warnaTerang = ['white', 'yellow', 'pink', '0xFF69B4', '0xFFD700', '0x00FFFF', '0xFFFFFF'];
    const fontColor = warnaTerang.includes(warnaHex.toLowerCase()) ? 'black' : 'white';
    
    const fontFile = path.join(__dirname, '..', 'font.ttf');

    try {
        execFileSync('ffmpeg', [
            '-y', '-loglevel', 'error',
            '-f', 'lavfi', '-i', 'color=c=' + warnaHex + ':s=600x600', 
            '-vf', 'drawtext=textfile=' + txtFile +
                ':fontfile=' + fontFile +
                ':fontsize=' + fontSize +
                ':fontcolor=' + fontColor +
                ':x=(w-text_w)/2:y=(h-text_h)/2:line_spacing=20',
            '-frames:v', '1', outFile
        ]);
        return fs.readFileSync(outFile);
    } finally {
        try { fs.unlinkSync(txtFile); } catch (e) {}
        try { fs.unlinkSync(outFile); } catch (e) {}
    }
}

module.exports = {
    name: 'brat',
    description: 'Buat gambar brat (contoh: .brat ungu ytd keren)',
    handler: async (sock, msg, sender, args) => {
        if (!args || !args.trim()) {
            await sock.sendMessage(sender, { text: 'Format: .brat [warna] <teks>\nWarna: ungu, putih, hitam, pink, merah, hijau, biru, kuning, abu, orange, tosca, coklat, emas, navy\nContoh: .brat ungu ytd keren' });
            return;
        }

        let warna = 'white';
        let teksBrat = args;

        const parts = args.split(' ');
        const kataPertama = parts[0].toLowerCase();
        
        // DAFTAR WARNA YANG DIDUKUNG (Sudah ditambah ungu, dll)
        const petaWarna = {
            'putih': 'white', 'hitam': 'black', 'pink': '0xFF69B4', 'merah': 'red', 
            'hijau': 'green', 'biru': 'blue', 'kuning': 'yellow', 'abu': 'gray', 
            'orange': 'orange', 'ungu': '0x800080', 'tosca': '0x00FFFF', 
            'coklat': '0x8B4513', 'emas': '0xFFD700', 'navy': 'navy', 'violet': 'violet'
        };

        if (petaWarna[kataPertama]) {
            warna = petaWarna[kataPertama];
            teksBrat = parts.slice(1).join(' '); // Sisanya jadi teks
        }

        if (!teksBrat) {
            await sock.sendMessage(sender, { text: 'Teksnya mana? Contoh: .brat ungu halo' });
            return;
        }

        const fontFile = path.join(__dirname, '..', 'font.ttf');
        if (!fs.existsSync(fontFile)) {
            await sock.sendMessage(sender, { text: 'Font belum ada.' });
            return;
        }

        try {
            const img = buatBrat(teksBrat, warna);
            await sock.sendMessage(sender, { image: img });
        } catch (e) {
            await sock.sendMessage(sender, { text: 'Gagal membuat brat: ' + e.message });
        }
    }
};
