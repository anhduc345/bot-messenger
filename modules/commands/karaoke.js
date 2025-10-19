// modules/commands/karaoke.js
const fs = require('fs-extra');
const path = require('path');

module.exports.config = {
  name: "karaoke",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "GPT mod",
  description: "Đọc lời karaoke từ file (gửi từng dòng theo interval). .karaoke <song> | .karaoke stop",
  commandCategory: "Trò Chơi",
  usages: "karaoke <songName>",
  cooldowns: 2
};

// lưu trạng thái session theo threadID
if (!global.client.karaokeSessions) global.client.karaokeSessions = new Map();

function parseLine(line, defaultDelay) {
  line = line.replace(/\r/g, '').trim();
  if (!line) return null;
  const m = line.match(/^\[(\d+)\](.*)$/);
  if (m) return { delay: Math.max(1, parseInt(m[1], 10)), text: m[2].trim() };
  return { delay: defaultDelay, text: line };
}

module.exports.run = async function({ event, api, args }) {
  const threadID = event.threadID;
  const senderID = event.senderID;
  const prefix = (global.config && global.config.PREFIX) ? global.config.PREFIX : ".";

  if (!args[0]) {
    return api.sendMessage(
      `Cách dùng:\n• ${prefix}karaoke <tên_bài>\n• ${prefix}karaoke stop\n\nLưu file lời vào: modules/commands/cache/lyrics/<tên_bài>.txt\nMỗi dòng là 1 câu. Để set delay dùng: [sốGiây]Nội dung`,
      threadID
    );
  }

  const cmd = args[0].toLowerCase();

  // stop session
  if (cmd === "stop") {
    const session = global.client.karaokeSessions.get(threadID);
    if (!session) return api.sendMessage("❌ Hiện không có karaoke đang chạy.", threadID);
    clearTimeout(session.timer);
    global.client.karaokeSessions.delete(threadID);
    return api.sendMessage("⏹️ Karaoke đã dừng.", threadID);
  }

  // check file exists
  const lyricsDir = path.join(__dirname, 'cache', 'lyrics');
  const filePath = path.join(lyricsDir, `${cmd}.txt`);
  if (!fs.existsSync(filePath)) {
    return api.sendMessage(`❌ Không tìm thấy bài "${cmd}". Put file vào:\nmodules/commands/cache/lyrics/${cmd}.txt`, threadID);
  }

  // nếu đã có session đang chạy -> từ chối
  if (global.client.karaokeSessions.has(threadID)) {
    return api.sendMessage("⚠️ Đã có karaoke đang chạy trong nhóm. Gõ `karaoke stop` để dừng trước khi bắt đầu bài mới.", threadID);
  }

  // đọc file và parse lines
  const raw = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  const defaultDelay = 4; // giây mặc định giữa câu
  const lines = raw.map(l => parseLine(l, defaultDelay)).filter(Boolean);

  if (!lines.length) return api.sendMessage("❌ File lời rỗng.", threadID);
  if (lines.length > 500) return api.sendMessage("⚠️ File quá dài (hạn chế <= 500 dòng).", threadID);

  // tạo session
  const session = {
    index: 0,
    lines,
    stopped: false,
    timer: null
  };
  global.client.karaokeSessions.set(threadID, session);

  // helper gửi dòng và schedule tiếp
  const sendNext = async () => {
    if (!global.client.karaokeSessions.has(threadID)) return; // session bị xóa
    const s = global.client.karaokeSessions.get(threadID);
    if (!s) return;
    if (s.index >= s.lines.length) {
      global.client.karaokeSessions.delete(threadID);
      return api.sendMessage("✅ Karaoke kết thúc. Cảm ơn mọi người!", threadID);
    }
    const obj = s.lines[s.index];
    // gửi dòng (nếu rỗng thì bỏ qua)
    if (obj && obj.text && obj.text.length) {
      try {
        await api.sendMessage(obj.text, threadID);
      } catch (e) {
        console.error("karaoke send error:", e);
      }
    }
    s.index++;
    // schedule lần tiếp theo
    const delayMs = (obj && obj.delay ? obj.delay : defaultDelay) * 1000;
    s.timer = setTimeout(sendNext, delayMs);
  };

  // bắt đầu: gửi dòng đầu tiên ngay (nếu muốn delay dòng đầu, đặt [s] ở đầu file)
  api.sendMessage(`🎤 Bắt đầu karaoke: "${cmd}" — ${lines.length} câu.\nGõ "${prefix}karaoke stop" để dừng.`, threadID)
    .then(() => {
      // chờ 800ms rồi start để tránh race
      session.timer = setTimeout(sendNext, 800);
    }).catch(err => {
      console.error("karaoke start error:", err);
      global.client.karaokeSessions.delete(threadID);
      api.sendMessage("❌ Không thể khởi động karaoke (lỗi gửi message).", threadID);
    });
};
