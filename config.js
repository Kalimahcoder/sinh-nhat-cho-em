/* =========================================================
   FILE NÀY LÀ NƠI DUY NHẤT BẠN CẦN SỬA NỘI DUNG
   - Giữ nguyên dấu ngoặc kép "..." và dấu phẩy cuối dòng
   - Muốn xuống dòng trong thư: thêm một đoạn mới vào paragraphs
   ========================================================= */

const CONFIG = {
  herName: "LyLy",            // Tên bạn gái
  yourName: "Chị KaLy",          // Tên của bạn
  dateText: "05 · 12 · 2026",   // Ngày sinh nhật

  heroMessage:
    "Chị làm trang này chỉ cho một người. Kéo xuống từ từ nha — có ảnh, có thư, và một món quà nhỏ đang chờ em mở.",

  // Ảnh lớn ở đầu trang (tự đổi qua lại mỗi vài giây). Nên dùng ảnh DỌC.
  heroPhotos: [
    "assets/photos/hero1.jpg",
    "assets/photos/hero2.jpg",
    "assets/photos/hero3.jpg",
  ],
  heroCaption: "Cô gái của anh",

  // Bộ sưu tập ảnh. Thêm/bớt bao nhiêu ảnh cũng được.
  gallery: [
    { src: "assets/photos/1.jpg", caption: "Lần đầu hẹn hò" },
    { src: "assets/photos/2.jpg", caption: "Nụ cười này" },
    { src: "assets/photos/3.jpg", caption: "Chuyến đi đầu tiên" },
    { src: "assets/photos/4.jpg", caption: "Em ngủ gật" },
    { src: "assets/photos/5.jpg", caption: "Sinh nhật năm ngoái" },
    { src: "assets/photos/6.jpg", caption: "Mãi bên nhau" },
  ],

  // Lá thư — hiện ra như đang gõ từng chữ
  letter: {
    greeting: "Gửi em yêu,",
    paragraphs: [
      "Viết đoạn thư thứ nhất ở đây — ví dụ kỷ niệm lần đầu hai đứa gặp nhau.",
      "Viết đoạn thứ hai — điều chị thích nhất ở em.",
      "Chúc em tuổi mới luôn cười thật nhiều, và mãi là cô gái của chị.",
    ],
    signature: "Yêu em, Tên Chị",
  },

  // Bài hát bạn tự thu âm (.mp3 hoặc .m4a đều được)
  song: {
    src: "assets/music/song.mp3",
    title: "Tên bài hát",
    note: "Hát không hay lắm, nhưng là thật lòng đó.",
  },

  // Số nến trên bánh kem (1 đến 7)
  candles: 3,

  // Tốc độ gõ chữ của lá thư (mili-giây / ký tự). Nhỏ hơn = nhanh hơn
  typingSpeed: 35,
  // Thời gian đổi ảnh ở đầu trang (mili-giây)
  heroInterval: 3500,
};
