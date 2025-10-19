const fs = require("fs");
const path = require("path");

module.exports.config = {
  name: "monhac",
  version: "1.2.0",
  hasPermssion: 0,
  credits: "GPT + Đức",
  description: "Phát nhạc ngẫu nhiên theo thể loại từ cache/music",
  commandCategory: "Giải trí",
  usages: "[thể loại]",
  cooldowns: 5
};

module.exports.run = async function({ api, event, args }) {
  const threadID = event.threadID;

  // 📁 Đường dẫn tới thư mục nhạc trong cache
  const musicDir = path.join(__dirname, "cache", "music");

  // Nếu chưa có thư mục thì báo lỗi
  if (!fs.existsSync(musicDir)) {
    return api.sendMessage("⚠️ Chưa có thư mục 'cache/music'. Hãy tạo và thêm nhạc vào đó!", threadID);
  }

  // Lấy danh sách thể loại (thư mục con)
  const categories = fs.readdirSync(musicDir).filter(f => 
    fs.lstatSync(path.join(musicDir, f)).isDirectory()
  );

  if (categories.length === 0)
    return api.sendMessage("⚠️ Không có thể loại nào trong thư mục 'cache/music'!", threadID);

  // Xác định thể loại
  let category = args[0];
  if (!category) category = categories[Math.floor(Math.random() * categories.length)];

  const categoryPath = path.join(musicDir, category);

  if (!fs.existsSync(categoryPath)) {
    return api.sendMessage(`❌ Không tìm thấy thể loại '${category}'.\n🎶 Thể loại có sẵn: ${categories.join(", ")}`, threadID);
  }

  // Lấy danh sách file nhạc
  const songs = fs.readdirSync(categoryPath).filter(file => file.endsWith(".mp3"));
  if (songs.length === 0)
    return api.sendMessage(`❌ Không có bài hát nào trong thể loại '${category}'.`, threadID);

  // Chọn ngẫu nhiên 1 bài hát
  const randomSong = songs[Math.floor(Math.random() * songs.length)];
  const songPath = path.join(categoryPath, randomSong);

  // Gửi thông báo và phát nhạc
  api.sendMessage(`🎧 Đang mở nhạc thể loại *${category}*...`, threadID, () => {
    api.sendMessage(
      { body: `🎵 Bài hát: ${randomSong}`, attachment: fs.createReadStream(songPath) },
      threadID
    );
  });
};
