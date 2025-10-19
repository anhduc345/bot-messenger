const axios = require("axios");
const fs = require("fs");
const path = require("path");

module.exports.config = {
  name: "ytb",
  version: "1.1.0",
  hasPermssion: 0,
  credits: "GPT + RapidAPI",
  description: "Tải video YouTube 720p qua RapidAPI (hỗ trợ cả link rút gọn youtu.be)",
  commandCategory: "Tiện ích",
  usages: "[link YouTube]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const link = args[0];
  if (!link)
    return api.sendMessage("❌ Vui lòng nhập link YouTube!", event.threadID, event.messageID);

  // 🔹 Xử lý lấy video ID cho mọi loại link
  let videoId;
  try {
    if (link.includes("youtu.be/")) {
      // Link rút gọn dạng https://youtu.be/abc123
      videoId = link.split("youtu.be/")[1].split("?")[0];
    } else if (link.includes("watch?v=")) {
      // Link dạng https://www.youtube.com/watch?v=abc123
      videoId = link.split("v=")[1].split("&")[0];
    } else {
      return api.sendMessage("⚠️ Link YouTube không hợp lệ!", event.threadID, event.messageID);
    }
  } catch {
    return api.sendMessage("⚠️ Không thể xử lý link YouTube!", event.threadID, event.messageID);
  }

  // 🔑 Dán API key RapidAPI của bạn
  const RAPID_API_KEY = "aacc4e6c34msh1632532a4001e3dp11e651jsn5c5bdaf17380";

  try {
    api.sendMessage("⏳ Đang lấy dữ liệu video, vui lòng chờ...", event.threadID, event.messageID);

    const res = await axios({
      method: "GET",
      url: `https://ytstream-download-youtube-videos.p.rapidapi.com/dl?id=${videoId}`,
      headers: {
        "x-rapidapi-host": "ytstream-download-youtube-videos.p.rapidapi.com",
        "x-rapidapi-key": RAPID_API_KEY
      }
    });

    const data = res.data;
    if (!data || !data.formats) {
      return api.sendMessage("⚠️ Không thể lấy thông tin video. Hãy thử link khác!", event.threadID, event.messageID);
    }

    const format = data.formats.find(f => f.quality === "720p") || data.formats[0];
    const videoUrl = format.url;
    const title = data.title || "Video YouTube";

    api.sendMessage(`📥 Đang tải: ${title}`, event.threadID);

    // 🔹 Tải video về tạm thời
    const filePath = path.join(__dirname, "cache", `${Date.now()}.mp4`);
    const writer = fs.createWriteStream(filePath);
    const response = await axios({
      url: videoUrl,
      method: "GET",
      responseType: "stream"
    });

    response.data.pipe(writer);
    writer.on("finish", () => {
      api.sendMessage(
        { body: `🎬 ${title}`, attachment: fs.createReadStream(filePath) },
        event.threadID,
        () => fs.unlinkSync(filePath)
      );
    });
  } catch (err) {
    console.error(err);
    api.sendMessage("❌ Lỗi khi tải video hoặc API bị giới hạn!", event.threadID, event.messageID);
  }
};
