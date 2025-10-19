/**
 * Lệnh Nối Từ HAI CHỮ (Phiên bản Cải Tiến)
 * Logic: Nối từ cuối cùng của cụm từ trước sang từ đầu tiên của cụm từ sau.
 * Ví dụ: "Ăn uống" (Từ cuối là UỐNG, kết thúc bằng G) -> "Giao tiếp" (Bắt đầu bằng G)
 */

module.exports.config = {
    name: "noitu",
    version: "1.2.0",
    hasPermssion: 0,
    credits: "Chuyển đổi & Cải tiến bởi Gemini/Google", 
    description: "Trò chơi nối từ, chỉ chấp nhận từ ghép hai chữ.",
    commandCategory: "Trò chơi",
    usages: "[on/off/start]",
    cooldowns: 5
};

// Hàm chuẩn hóa từ (bỏ dấu và chuyển về chữ thường)
function normalize(str) {
    if (!str) return "";
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

// Từ điển bot (Tập trung vào từ ghép/ghép đôi 2 chữ)
const botDictionary = [
    "ăn uống", "ấm áp", "âm thanh", "áp lực",
    "bạn bè", "bằng phẳng", "bảo vệ", "bình yên",
    "ca hát", "can đảm", "chăm chỉ", "chậm chạp", "chân thành",
    "dễ dàng", "dũng cảm", "dọn dẹp", "du lịch",
    "em út", "em gái",
    "giúp đỡ", "gọn gàng", "giao tiếp", "gia đình",
    "hạnh phúc", "học tập", "hợp tác", "hoàn hảo",
    "kiên nhẫn", "kĩ năng", "khỏe mạnh",
    "lao động", "lãnh đạo", "làm việc", "lâu dài",
    "mạnh mẽ", "mỉm cười", "màu sắc", "mong muốn",
    "nhanh nhẹn", "nhân ái", "nhiệt tình", "niềm vui",
    "ổn định", "oai hùng",
    "phấn đấu", "phong phú", "phát triển",
    "quyết tâm", "quy tắc",
    "rộng rãi", "rèn luyện",
    "sáng tạo", "sẵn sàng", "sự thật",
    "thành công", "thông minh", "tham gia", "tình yêu",
    "u ám", "uống nước", "ưu tiên",
    "vui vẻ", "vận động", "vượt qua",
    "xa xôi", "xinh xắn", "xúc động",
    "yên tĩnh", "yêu quý", "ý chí", "y tế"
];


module.exports.run = async ({ api, event, args, Threads }) => {
    const threadPrefix = global.data.threadData.get(event.threadID)?.prefix || global.config.PREFIX;
    const commandName = this.config.name;
    const { threadID, messageID } = event;

    let threadData = await Threads.getData(threadID);
    let noituData = threadData.data.noitu || { status: "off", lastWord: "", lastUserID: "" };

    const subcommand = args[0] ? args[0].toLowerCase() : "";

    if (subcommand === "on" || subcommand === "start") {
        // ... (Logic khởi động game tương tự)
        if (noituData.status === "on") {
            return api.sendMessage(`Trò chơi nối từ đã được kích hoạt rồi. Từ cuối cùng là: "${noituData.lastWord || "Chưa có từ nào"}"`, threadID, messageID);
        }

        noituData = { status: "on", lastWord: "", lastUserID: "" };
        threadData.data.noitu = noituData;
        await Threads.setData(threadID, { data: threadData.data });

        api.sendMessage("Đã kích hoạt trò chơi nối từ hai chữ! Bot sẽ bắt đầu trước. Hãy trả lời bằng một cụm từ **HAI CHỮ** (ví dụ: 'ăn uống', 'làm việc').", threadID, messageID);

        const startingWords = ["ăn uống", "ca hát", "sáng tạo", "thông minh", "ấm áp"];
        const randomWord = startingWords[Math.floor(Math.random() * startingWords.length)];

        noituData.lastWord = randomWord;
        noituData.lastUserID = api.getCurrentUserID();
        threadData.data.noitu = noituData;
        await Threads.setData(threadID, { data: threadData.data });

        const nextStartChar = normalize(randomWord.split(' ')[1]).slice(-1).toUpperCase();
        return api.sendMessage(`Bot bắt đầu với cụm từ: **${randomWord.toUpperCase()}**\n(Cụm từ tiếp theo phải bắt đầu bằng chữ cái: **${nextStartChar}**)`, threadID);

    } else if (subcommand === "off") {
        // ... (Logic tắt game tương tự)
        if (noituData.status === "off") {
            return api.sendMessage("Trò chơi nối từ chưa được kích hoạt.", threadID, messageID);
        }

        noituData = { status: "off", lastWord: "", lastUserID: "" };
        threadData.data.noitu = noituData;
        await Threads.setData(threadID, { data: threadData.data });

        return api.sendMessage("Đã tắt trò chơi nối từ hai chữ. Tạm biệt!", threadID, messageID);

    } else {
        const statusMsg = noituData.status === "on" 
            ? `Trò chơi đang hoạt động. Từ cuối cùng: **${noituData.lastWord.toUpperCase()}**` 
            : "Trò chơi hiện đang tắt.";

        return api.sendMessage(`Lệnh Nối Từ Hai Chữ:\n${statusMsg}\n\nCách dùng:\n» ${threadPrefix}${commandName} start/on: Bật/Bắt đầu game.\n» ${threadPrefix}${commandName} off: Tắt game.`, threadID, messageID);
    }
};

module.exports.handleEvent = async ({ api, event, Threads }) => {
    const { threadID, messageID, body, senderID } = event;

    if (body && (body.startsWith(global.config.PREFIX) || body.startsWith(global.data.threadData.get(threadID)?.prefix || "")) || senderID == api.getCurrentUserID()) return;

    let threadData = await Threads.getData(threadID);
    let noituData = threadData.data.noitu || { status: "off", lastWord: "", lastUserID: "" };

    if (noituData.status !== "on" || !noituData.lastWord) return;

    // Lấy ký tự cuối cùng của từ THỨ HAI của cụm từ BOT
    const lastWords = noituData.lastWord.toLowerCase().split(' ');
    const lastBotWord = lastWords.slice(-1)[0]; 
    const lastChar = normalize(lastBotWord).slice(-1);

    const userMessage = body.trim();
    const userWords = userMessage.toLowerCase().split(' ');

    // 1. Kiểm tra phải là từ/cụm từ hai chữ không
    if (userWords.length !== 2) {
        return api.sendMessage(`❌ Cần phải là một cụm từ **HAI CHỮ** (ví dụ: "học tập").`, threadID, messageID);
    }

    const firstUserWord = userWords[0]; // Từ đầu tiên của người dùng
    const secondUserWord = userWords[1]; // Từ thứ hai của người dùng

    // 2. Kiểm tra từ đầu tiên của người dùng có bắt đầu bằng ký tự cuối cùng của từ cuối cùng của bot không
    if (normalize(firstUserWord).charAt(0) !== lastChar) {
        return api.sendMessage(`❌ Cụm từ của bạn phải bắt đầu bằng chữ cái đầu của từ: **${lastChar.toUpperCase()}** (Từ cuối cùng của Bot là **${lastBotWord.toUpperCase()}**).\n\nCụm từ cuối cùng là: **${noituData.lastWord.toUpperCase()}**`, threadID, messageID);
    }

    // 3. Nếu hợp lệ, cập nhật và tìm từ bot
    noituData.lastWord = userMessage;
    noituData.lastUserID = senderID;

    threadData.data.noitu = noituData;
    await Threads.setData(threadID, { data: threadData.data });

    // ===============================================
    // PHẦN LOGIC BOT NỐI TỪ
    // ===============================================
    // Lấy ký tự cuối cùng của từ THỨ HAI người dùng gửi
    const nextChar = normalize(secondUserWord).slice(-1); 

    // Tìm từ bot có thể nối (Sử dụng hàm normalize)
    const botWord = botDictionary.find(word => normalize(word.split(' ')[0]).charAt(0) === nextChar);

    if (botWord) {
        // Cập nhật trạng thái
        noituData.lastWord = botWord;
        noituData.lastUserID = api.getCurrentUserID();
        threadData.data.noitu = noituData;
        await Threads.setData(threadID, { data: threadData.data });

        // Gửi từ và thông báo lượt người dùng
        const nextStartChar = normalize(botWord.split(' ')[1]).slice(-1);
        api.sendMessage(`➡️ Bot nối: **${botWord.toUpperCase()}**\n(Cụm từ tiếp theo phải bắt đầu bằng chữ cái: **${nextStartChar.toUpperCase()}**)`, threadID);

    } else {
        // Bot thua cuộc
        noituData.status = "off";
        threadData.data.noitu = noituData;
        await Threads.setData(threadID, { data: threadData.data });

        api.sendMessage(`😭 Bot thua rồi! Bot không tìm được cụm từ hai chữ bắt đầu bằng chữ **${nextChar.toUpperCase()}**.\n\nTrò chơi kết thúc!`, threadID);
    }
};