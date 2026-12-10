const quotes = ['Jangan menunggu waktu tepat. Ambil waktu dan buat itu tepat.', 'Kegagalan adalah bumbu kesuksesan.', 'Bandingkan dirimu hari ini dengan dirimu kemarin.'];
module.exports = { name: 'quote', aliases: ['quotes'], description: 'Quote motivasi acak', handler: async (sock, msg, sender) => {
    await sock.sendMessage(sender, { text: quotes[Math.floor(Math.random()*quotes.length)] });
}};
