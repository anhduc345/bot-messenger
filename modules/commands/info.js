/**
 * Lệnh Xem Thông Tin Người Dùng (info)
 * Sử dụng API để lấy UID và thông tin Facebook.
 */
module.exports.config = {
    name: "info",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Nhà Phát hành: Đức",
    description: "Xem thông tin cá nhân của bạn hoặc của người được tag.",
    commandCategory: "tiện ích",
    usages: "[tag] hoặc [reply]",
    cooldowns: 5
};

module.exports.run = async ({ api, event, args, Users }) => {
    const { threadID, messageID, senderID, mentions, type } = event;
    let targetID;

    // 1. Xác định ID mục tiêu (Target ID)
    if (type === "message_reply") {
        // Nếu là trả lời tin nhắn (reply)
        targetID = event.messageReply.senderID;
    } else if (Object.keys(mentions).length !== 0) {
        // Nếu là tag (mentions)
        targetID = Object.keys(mentions)[0];
    } else {
        // Nếu không tag/reply, lấy thông tin của chính người gửi lệnh
        targetID = senderID;
    }

    try {
        // Lấy thông tin chi tiết từ Users Model
        const userInfo = await Users.getData(targetID);
        const name = userInfo.name;
        const uid = targetID;

        // Lấy link avatar
        const avatarUrl = `https://graph.facebook.com/${targetID}/picture?width=720&height=720&access_token=6628568379%7Cc1e620fa708a1d5696fb9e658b564170`;

        // 2. Lấy thời gian hiện tại
        const date = new Date();
        const year = date.getFullYear();

        // 3. Chuẩn bị nội dung gửi đi
        const msg = 
            `====== THÔNG TIN NGƯỜI DÙNG ======\n` +
            `\n👤 Tên: ${name}` +
            `\n🆔 UID: ${uid}` +
            `\n🔗 Profile: https://fb.me/${uid}` +
            `\n📅 Năm hiện tại: ${year}` +
            `\n\n📌 *Tất cả thông tin được lấy từ dữ liệu công khai của Facebook.`;

        // 4. Tải ảnh và gửi tin nhắn
        const res = await global.utils.getStreamFromURL(avatarUrl);

        if (!res) {
            // Nếu không tải được ảnh avatar
            return api.sendMessage(msg + "\n\n(Không tải được ảnh đại diện)", threadID, messageID);
        }

        return api.sendMessage({
            body: msg,
            attachment: res
        }, threadID, messageID);

    } catch (e) {
        console.error("Lỗi khi lấy thông tin người dùng:", e);
        api.sendMessage("❌ Không thể tìm thấy thông tin của người dùng này. Có thể họ đã chặn bot hoặc tài khoản bị hạn chế.", threadID, messageID);
    }
};