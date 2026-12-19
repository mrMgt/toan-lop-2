# Nâng cấp 17-Dec-2026 — Vương Quốc Toán Học Lớp 2

Bản nâng cấp tập trung vào **hai mục tiêu chính**:
1. **Làm giàu dạng bài tập và tương tác** để bé không bị nhàm chán khi luyện tập lâu dài.
2. **Bảo toàn 100% kết quả học tập hiện có** của bé đang lưu trên trình duyệt.

---

## 1. Bảo toàn tiến độ & kết quả đang lưu của bé

- **Giữ nguyên khóa lưu trữ**: Vẫn sử dụng `STORAGE_KEY = 'vuong_quoc_toan_2_state_v1'` trong `app.js` và giữ nguyên toàn bộ `id` của 8 chủ đề (`TOPICS`) và 16 huy hiệu (`BADGES`).
- **Tự động nâng cấp dữ liệu cũ (`migrateProgressState`)**: Hàm `LearningEngine.migrateProgressState()` trong `learning.js` trộn dữ liệu v1 đã lưu của bé (tên, nhân vật, `xp`, `level`, `totalStars`, `dailyStreak`, `topicStats`, `unlockedBadges`, `mistakesQueue`, `dailyLog`, `confidence`, `speedBestScore`, `battleStage`, `expertCorrectCount`...) với các trường mới (`unlockedHeroes`, `unlockedThemes`, `activeTheme`, `dailyChallengeDate`, `dailyChallengeDone`).
- **Tương thích câu làm sai cũ**: Các câu sai cũ nằm trong `mistakesQueue` vẫn được render và chấm bình thường qua 5 kiểu cũ (`choice`, `input`, `compare`, `order`, `truefalse`).
- **Cập nhật cache offline**: `CACHE_NAME` trong `sw.js` được nâng lên `'vuong-quoc-toan-2-v3'` để trình duyệt tự làm mới tài nguyên khi chạy qua HTTP/HTTPS.

> **Khuyến nghị thao tác trước khi cho bé mở bản mới:**
> 1. Trên trình duyệt bé đang học, mở **Bảng cho phụ huynh (`👨‍👩‍👧`) → `⬇️ Xuất tiến độ`** để lưu dự phòng 1 tệp JSON.
> 2. Mở bản mới bằng **đúng địa chỉ/cách mở cũ** (ví dụ cùng đường dẫn `index.html` hoặc cùng `http://localhost:8080`) để `localStorage` nhận đúng dữ liệu hiện tại, sau đó nhấn tải lại trang.

---

## 2. Các dạng bài tập & tương tác mới (chống nhàm chán)

### A. Hai kiểu tương tác thao tác trực tiếp mới
1. **Xoay đồng hồ tương tác (`clock-set`)** — chủ đề *Xem Đồng Hồ & Lịch*:
   - Bé bấm các nút `-1 giờ`, `+1 giờ`, `±30 / ±15 / ±5 phút` để tự quay kim đồng hồ SVG tới giờ đề bài yêu cầu (hoặc tính giờ sau khi trôi qua một khoảng thời gian).
2. **Siêu thị nhí — Chọn tờ tiền trả hàng (`money-pay`)** — chủ đề *Tiền Việt & Biểu Đồ*:
   - Bé chạm các tờ tiền (`1.000đ`, `2.000đ`, `5.000đ`, `10.000đ`, `20.000đ`) bỏ vào ví (có thể chạm vào tờ đã chọn để bỏ ra), nhìn tổng tiền cập nhật theo thời gian thực và trả đúng giá món đồ.

### B. Các dạng đề trực quan SVG & tư duy mới trong 8 chủ đề
- **Tia số nhảy cóc (`renderNumberLineSvg`)**: Chú ếch nhảy qua các bước trên tia số (Cộng trừ 100, Số phạm vi 1000).
- **Tháp số 3 tầng (`renderNumberPyramidSvg`)**: Ô trên bằng tổng 2 ô liền dưới, khuyết ô đỉnh/giữa/đáy (Cộng trừ 100, Cộng trừ 1000).
- **Cỗ máy biến đổi số (`renderMachineSvg`)**: Số đi qua 2 bánh răng phép tính (tính đầu ra hoặc suy ngược đầu vào ở Cộng trừ 100 và Bảng nhân chia).
- **Cân thăng bằng SVG (`renderBalanceScaleSvg`)**: Cân 2 đĩa minh họa trực quan giúp bé tìm cân nặng đồ vật ở mức Thiên tài.
- **Thước kẻ SVG — Đo đúng & đo lệch vạch 0 (`renderRulerSvg`)**: Bút chì đặt ở vạch `0` (Cơ bản) hoặc đặt lệch vạch `0` từ `start` đến `end` (Nâng cao) trong *Hình Học & Đo Lường*.
- **Đếm đoạn thẳng trên 3–4 điểm thẳng hàng (`renderLineSegmentsSvg`)**: Thực hành đếm đoạn đơn + đoạn ghép.
- **Bắt lỗi sai của Bạn Robot (`truefalse`)**: Robot làm sai do quên nhớ 1 khi đặt tính cộng, hoặc cộng trước khi nhân — bé đóng vai người chấm bài đúng/sai.
- **Mở rộng dạng chạm sắp xếp (`order`)**:
  - Sắp xếp 4 mốc thời gian trong ngày từ sớm đến muộn (*Xem Đồng Hồ & Lịch*).
  - Sắp xếp 4 độ dài khác đơn vị `cm / dm / m` (*Hình Học & Đo Lường*).
- **Làm dày các mức độ còn ít mẫu**:
  - *Bảng Nhân & Chia* (Cơ bản): bổ sung phép chia trực quan bằng đĩa quà và chuyển tổng các số hạng bằng nhau thành phép nhân.
  - *Toán Đố Thông Minh* (Nâng cao): bổ sung bài chia đều rồi thêm vào một đĩa.

---

## 3. Chế độ mới & hoàn thiện vòng lặp thưởng

- **🏴‍☠️ Rương Kho Báu Hôm Nay (`treasure` mode)**:
  - Tổ hợp 3 câu tương tác đặc biệt mỗi lượt (đồng hồ/thước kẻ, tháp số/cỗ máy/cân, siêu thị trả tiền).
  - Hoàn thành lần đầu mỗi ngày nhận thưởng **`+30 ⭐` & `+30 XP`** (có thể chơi lại nhiều lần để luyện tập).
- **🛍️ Cửa Hàng Đổi Sao (`#shopModal`)**:
  - Kích hoạt kho `SHOP_HEROES` (6 nhân vật mở khóa từ 40–220 ⭐: Cáo Tinh Anh, Gấu Trúc, Kỳ Lân, Khủng Long, Phi Hành Gia, Sư Tử Hoàng Gia) và `SHOP_THEMES` (4 giao diện nền: Bầu Trời Mùa Xuân, Rừng Xanh Cổ Tích, Đại Dương Mát Lành, Vũ Trụ Sao Băng).
  - Mở khóa huy hiệu `shop-collector` (*Nhà Sưu Tầm Nhí*) khi mua vật phẩm đầu tiên; đồng bộ nhân vật đã mua vào Hồ Sơ.
- **⚔️ Sửa lỗi mở khóa huy hiệu `battle-champion`**:
  - Tự động mở khóa huy hiệu *Chinh Phục 8 Ải* khi bé đánh bại Đại Boss Ải 8 trong Đấu Trường Quái Vật.
- **📊 Phân loại lỗi mới trong `learning.js`**:
  - Bổ sung nhóm `time-logic` (*Nhầm giờ / phút trên đồng hồ*) và `money-logic` (*Nhầm khi cộng mệnh giá tiền*) cho Bảng Phụ Huynh.

---

## 4. Tệp đã thay đổi & kết quả kiểm thử

- **Tệp cập nhật**:
  - `curriculum.js`
  - `learning.js`
  - `index.html`
  - `styles.css`
  - `app.js`
  - `sw.js`
  - `tests/curriculum.test.js`
  - `tests/learning.test.js`
- **Kiểm thử sau chỉnh sửa cuối**:
  - `node --check` trên `app.js`, `sw.js`, `curriculum.js`, `learning.js`: **không có lỗi cú pháp**.
  - `node --test tests/curriculum.test.js tests/learning.test.js`: **19/19 test pass (0 fail)**, bao gồm test kiểm chứng `migrateProgressState` bảo toàn dữ liệu v1 cũ của bé.
