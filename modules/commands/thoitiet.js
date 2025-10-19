const axios = require('axios');

// THAY THẾ 'YOUR_OPENWEATHERMAP_API_KEY' BẰNG API KEY CỦA BẠN
const apiKey = '8dbf515f50e73b6902418ab5047bdd5f'; // Thay thế bằng API key của bạn từ OpenWeatherMap';
const lang = 'vi'; // Ngôn ngữ trả về là Tiếng Việt
const units = 'metric'; // Đơn vị đo là Celcius

module.exports.config = {
    name: "thoitiet",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Chuyển đổi bởi Gemini/Google", // Credit gốc (Original author credit)
    description: "Xem thông tin thời tiết theo tên thành phố.",
    commandCategory: "tiện ích",
    usages: "[city_name]",
    cooldowns: 5
};

module.exports.run = async ({ api, event, args }) => {
    const city = args.join(" ");

    if (!city) {
        return api.sendMessage("Vui lòng nhập tên thành phố bạn muốn xem thời tiết.", event.threadID, event.messageID);
    }

    try {
        const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
            params: {
                q: city,
                appid: apiKey,
                units: units,
                lang: lang
            }
        });

        const weatherData = response.data;
        const temp = weatherData.main.temp;
        const feelsLike = weatherData.main.feels_like;
        const description = weatherData.weather[0].description;
        const humidity = weatherData.main.humidity;
        const windSpeed = weatherData.wind.speed;
        const country = weatherData.sys.country;
        const cityName = weatherData.name;

        // Chuyển đổi thời gian Sunrise/Sunset sang múi giờ Việt Nam (GMT+7)
        const sunriseTime = new Date(weatherData.sys.sunrise * 1000).toLocaleString("vi-VN", { timeZone: 'Asia/Ho_Chi_Minh', hour12: false });
        const sunsetTime = new Date(weatherData.sys.sunset * 1000).toLocaleString("vi-VN", { timeZone: 'Asia/Ho_Chi_Minh', hour12: false });

        const message = 
            `====== THỜI TIẾT TẠI ${cityName} (${country}) ======\n` +
            `\n🌡️ Nhiệt độ: ${temp}°C` +
            `\n🌡️ Cảm giác như: ${feelsLike}°C` +
            `\n\n☁️ Mô tả: ${description.charAt(0).toUpperCase() + description.slice(1)}` + // Viết hoa chữ cái đầu
            `\n💧 Độ ẩm: ${humidity}%` +
            `\n💨 Tốc độ gió: ${windSpeed} m/s` +
            `\n\n☀️ Bình minh: ${sunriseTime.split(', ')[1]} (Giờ VN)` +
            `\n🌙 Hoàng hôn: ${sunsetTime.split(', ')[1]} (Giờ VN)`;

        api.sendMessage(message, event.threadID, event.messageID);

    } catch (error) {
        console.error("Lỗi khi gọi API thời tiết:", error.message);
        api.sendMessage(`Không tìm thấy thông tin thời tiết cho thành phố "${city}". Vui lòng kiểm tra lại tên thành phố.`, event.threadID, event.messageID);
    }
};