const axios = require("axios");
const fs = require("fs");
const path = require("path");
const qs = require("qs");

module.exports.config = {
  name: "download",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "GPT + RapidAPI",
  description: "Tải video từ YouTube, TikTok, Facebook, Instagram,... qua API Snap-Video3",
  commandCategory: "Tiện ích",
  usages: "[link video]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const link = args[0];
  if (!link)
    return api.sendMessage("❌ Vui lòng nhập link video YouTube/TikTok cần tải!", event.threadID, event.messageID);

  // 🔑 Dán API key RapidAPI của bạn vào đây
  const RAPID_API_KEY = "aacc4e6c34msh1632532a4001e3dp11e651jsn5c5bdaf17380";

  try {
    api.sendMessage("⏳ Đang xử lý link, vui lòng chờ...", event.threadID, event.messageID);

    // 🔹 Gọi API Snap-Video3
    const options = {
      method: "POST",
      url: "https://snap-video3.p.rapidapi.com/download",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        "x-rapidapi-host": "snap-video3.p.rapidapi.com",
        "x-rapidapi-key": RAPID_API_KEY
      },
      data: qs.stringify({ url: link })
    };

    const res = await axios.request(options);
    const data = res.data;

    if (!data || !data.url || data.url.length === 0) {
      console.log(data);
      return api.sendMessage("⚠️ Không thể lấy link tải video. Thử lại với link khác!", event.threadID, event.messageID);
    }

    // 🔹 Lấy link video đầu tiên (mp4)
    const videoUrl = data.url[0].url || data.url[0];
    const title = data.title || "Video tải về";

    api.sendMessage(`📥 Đang tải: ${title}`, event.threadID);

    // 🔹 Tải file video tạm
    const filePath = path.join(__dirname, "cache", `${Date.now()}.mp4`);
    const writer = fs.createWriteStream(filePath);
    const videoStream = await axios({
      url: videoUrl,
      method: "GET",
      responseType: "stream"
    });
    videoStream.data.pipe(writer);

    writer.on("finish", () => {
      api.sendMessage(
        { body: `🎬 ${title}`, attachment: fs.createReadStream(filePath) },
        event.threadID,
        () => fs.unlinkSync(filePath)
      );
    });
  } catch (error) {
    console.error(error);
    api.sendMessage("❌ Lỗi khi tải video hoặc API bị giới hạn!", event.threadID, event.messageID);
  }
};
