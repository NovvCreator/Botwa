module.exports = {
    name: 'dare',
    hidden: true, // Penanda agar tidak muncul di menu
    description: 'Fitur sudah dihapus',
    handler: async (sock, msg, sender) => {
        await sock.sendMessage(sender, { 
            text: '⚠️ *FITUR DIHAPUS*\n\nFitur Dare sudah tidak tersedia lagi di bot ini. Silakan main game *Truth* atau game lainnya!' 
        });
    }
};
