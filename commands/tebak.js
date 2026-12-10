const games = new Map();
module.exports = { name: 'tebak', aliases: ['game'], description: 'Game tebak angka 1-100', games: games, handler: async (sock, msg, sender) => {
    const angka = Math.floor(Math.random()*100)+1;
    games.set(sender, { angka: angka, percobaan: 0 });
    await sock.sendMessage(sender, { text: 'Game tebak angka dimulai! Saya pilih 1-100. Ketik angka untuk menebak, atau "nyerah".' });
}};
