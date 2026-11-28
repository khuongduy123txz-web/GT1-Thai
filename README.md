# BK-Algebra – Hệ thống Cá nhân hóa Lộ trình Học tập Môn Đại số (ĐHBK Hà Nội)

Nền tảng học tập cá nhân hóa môn **Đại số** dành cho sinh viên **Đại học Bách khoa Hà Nội (HUST)**, xây dựng dựa trên khung chuẩn gốc **MI1141** của Khoa Toán – Tin (FMI / SAMI) và đối chiếu thực tế cho các mã học phần **MI1142, MI1143, MI1144, MI1141Q**.

---

## 1. Điểm nổi bật Học thuật & Cá nhân hóa

### 1.1. Chuẩn học thuật & Đối chiếu Mã học phần HUST
- **MI1141 (4 tín chỉ `4(3-2-0-8)` – Đã xác minh):** Khung chuẩn gốc đầy đủ 5 chương cho Nhóm ngành 1 & Tài năng (CNTT, Điện – Điện tử, Cơ khí, Toán – Tin), bao gồm trọn vẹn Cấu trúc đại số (Nhóm – Vành – Trường), Không gian véc-tơ tổng quát ($\mathbb{R}^n, P_n[x], M_{m\times n}$) và Chéo hóa trực giao.
- **MI1142 (3 tín chỉ `3(2-2-0-6)` – Đã xác minh):** Nhóm ngành 2 (Hóa, Sinh, Thực phẩm, Môi trường, Vật liệu, Dệt may) – tự động lược bỏ chứng minh Nhóm – Vành – Trường trừu tượng, tập trung kỹ năng Ma trận, Hệ PTTT và $\mathbb{R}^n$.
- **MI1143 (4 tín chỉ `4(3-2-0-8)` – Đã xác minh):** Nhóm ngành 3 (Trường Kinh tế SEM) – tăng cường **Mô hình cân đối liên ngành Input–Output Leontief** $(I - A)X = B$ ở Chương 2 và **Tiêu chuẩn Sylvester** xét dấu cực trị kinh tế ở Chương 5.
- **MI1144 (3 tín chỉ `3(2-2-0-6)` – Xác minh khung chung):** Chương trình chuẩn tích hợp mới – rút gọn tối đa Chương 1 để đi thẳng vào Đại số tuyến tính.
- **MI1141Q (`4(3-2-0-8)` – Ghi rõ trạng thái `unverified`):** Chương trình Tiên tiến ELITECH giảng dạy bằng tiếng Anh – minh bạch trạng thái chưa xác minh đầy đủ chi tiết từng khóa và cho phép **Quản trị viên (Admin)** cập nhật, xác minh trực tiếp trên giao diện.

### 1.2. Ba nhóm người học – Ba cơ chế lộ trình tách biệt hoàn toàn
1. **Nhóm 1 – Sinh viên năm nhất đang học Đại số:**
   - Lộ trình **4 chặng trong 14 ngày** chia nhỏ 15–25 phút/nhiệm vụ (Cognitive Load Theory).
   - **Cổng Flashcard đầu phiên (Retrieval Gate):** Khóa bài học mới cho tới khi sinh viên hoàn thành truy xuất chủ động Flashcard của chương.
   - Nhịp ôn giãn cách **1–3–7**, Tờ công thức 1 trang, Checklist điều kiện, **Lưới dấu ma trận**, Gợi ý bậc thang 3 cấp và Kiểm tra cuối mỗi chặng.
2. **Nhóm 2 – Sinh viên học cải thiện / học lại:**
   - **Ngày 1 bắt buộc làm Bài Kiểm tra Chẩn đoán (Diagnostic Test)** 10 câu phủ 5 chương.
   - Tự động phân loại từng chương thành **Đã nắm vững ($\ge 80\%$)**, **Chưa chắc chắn ($45\%–79\%$)** và **Mất gốc ($< 45\%$)**.
   - **Tự động rút gọn 80%** các chương đã nắm vững, dồn quỹ 14 ngày ưu tiên khắc phục các chương mất gốc (đặc biệt ưu tiên Không gian Véc-tơ & Ma trận khi yếu), giải thích nguyên nhân lỗi sai và kết thúc bằng **Bài Kiểm tra Đối chiếu Ngày 14** (so sánh điểm Trước – Sau từng chương).
3. **Nhóm 3 – Sinh viên đã PASS học phần Đại số:**
   - **Không giao bài tập tính toán nặng hay đề luyện thi.**
   - Phiên duy trì nhanh **5–15 phút** có đồng hồ bấm giờ, Flashcard bản chất khái niệm, **Sơ đồ tư duy SVG tương tác 5 chương**, **Tra cứu nhanh tức thì** và bản đồ vận dụng sang các học phần chuyên ngành tiếp theo (`IT3190` Học máy, `EE3280` Điều khiển tự động, `EM3220` Kinh tế lượng, `MI1121` Giải tích II/III).

### 1.3. Cơ sở tâm lý học: CLT, Spaced Repetition 1–3–7 & Mô hình lỗi James Reason
- **Lapse (Quên điều kiện/công thức):** Khắc phục bằng *Checklist điều kiện* và lịch ôn *1–3–7*.
- **Slip (Sơ suất dấu biến đổi ma trận):** Khắc phục bằng công cụ tương tác *Lưới dấu ma trận (`3×3`, `4×4`)* và bộ gác dấu biến đổi sơ cấp dòng.
- **Mistake (Hiểu sai bản chất):** Khắc phục bằng phân tích phương án nhiễu và phản ví dụ.
- **Violation (Cố tình bỏ qua tự giải, đòi xem đáp án ngay):** Hệ thống **từ chối mở lời giải đầy đủ** nếu người học chưa tự thử sức, đồng thời ghi nhận cảnh báo `Violation` và hướng dẫn mở *Gợi ý bậc thang 1 → 2 → 3*.

---

## 2. Kiến trúc Kỹ thuật

```text
hust-algebra-roadmap/
├── src/
│   ├── server.js               # HTTP API Server & Static + KaTeX local server
│   ├── auth.js                 # Xác thực phiên (scrypt + HttpOnly cookie) & Phân quyền RBAC
│   ├── db/
│   │   ├── schema.js           # Lược đồ SQLite (13 bảng, chế độ WAL, khóa ngoại)
│   │   ├── academic-data.js    # Kho dữ liệu học thuật HUST tách rời hoàn toàn khỏi UI
│   │   └── seed.js             # Khởi tạo học liệu & 5 tài khoản mẫu
│   └── engine/
│       └── roadmap-engine.js   # Bộ máy sinh lộ trình 3 nhóm, lịch 1–3–7 & James Reason
├── public/
│   ├── index.html              # Giao diện chính (Hỗ trợ Light/Dark mode, a11y)
│   ├── styles.css              # Design system trung tính học thuật (IBM Plex Sans/Mono)
│   └── js/
│       ├── app.js              # Điều phối Onboarding, Dashboard, Roadmap, Study, Flashcard, Admin
│       ├── matrix-grid.js      # Module tương tác Lưới dấu ma trận & Phần bù đại số
│       ├── mindmap.js          # Sơ đồ tư duy SVG 5 chương, Tra cứu nhanh & Nhật ký lỗi
│       └── render-utils.js     # Bộ dựng Markdown + KaTeX an toàn XSS
├── tests/
│   └── system.test.js          # Kiểm thử tích hợp tự động toàn bộ 9 tiêu chí nghiệm thu
├── Dockerfile
└── docker-compose.yml
```

- **Yêu cầu môi trường:** Node.js `>= 22.5.0` (khuyến nghị Node 24 LTS – sử dụng `node:sqlite` tích hợp sẵn, không cần trình biên dịch C++ ngoài) hoặc Docker.
- **Toán học:** `katex` được phục vụ cục bộ tại `/vendor/katex/`, hiển thị công thức tức thì ngay cả khi không có Internet.

---

## 3. Hướng dẫn Cài đặt & Chạy Chế độ Phát triển (Local)

```bash
# 1. Cài đặt phụ thuộc (KaTeX)
npm install

# 2. Khởi tạo (hoặc làm mới) cơ sở dữ liệu mẫu SQLite
npm run seed

# 3. Chạy kiểm thử tự động toàn bộ chức năng
npm test

# 4. Khởi chạy máy chủ ở chế độ phát triển (tự động reload khi sửa code)
npm run dev
# Hoặc chế độ tiêu chuẩn:
npm start
```

Mở trình duyệt truy cập: **http://localhost:3000**

Biến môi trường tùy chọn:
- `PORT`: Cổng chạy máy chủ (mặc định `3000`).
- `DB_PATH`: Đường dẫn tệp SQLite (mặc định `./data/hust_algebra.sqlite`).

---

## 4. Hướng dẫn Chạy bằng Docker

```bash
# Sử dụng Docker Compose (tự động lưu bền vững dữ liệu SQLite qua Docker Volume)
docker compose up --build -d

# Kiểm tra trạng thái container
docker compose ps

# Dừng hệ thống
docker compose down
```

Hoặc chạy trực tiếp bằng `docker build`:
```bash
docker build -t hust-algebra-roadmap .
docker run -d -p 3000:3000 -v hust_algebra_data:/app/data --name bk-algebra hust-algebra-roadmap
```

Truy cập ứng dụng tại: **http://localhost:3000**

---

## 5. Tài khoản Demo Trải nghiệm Ngay

Trên màn hình trang chủ có nút **Vào ngay 1-click** cho toàn bộ tài khoản mẫu dưới đây:

| Tài khoản | Mật khẩu | Vai trò / Nhóm đối tượng | Mã học phần & Ngành mẫu |
|---|---|---|---|
| `sv_nhom1` | `123456` | **Nhóm 1** – Năm nhất đang học (Ngày 4 / Chặng 2) | `MI1141` – Khoa học máy tính (IT1 – SoICT) |
| `sv_kinhte` | `123456` | **Nhóm 1** – Năm nhất khối Kinh tế (Leontief & Sylvester) | `MI1143` – Phân tích kinh doanh (BA – SEM) |
| `sv_nhom2` | `123456` | **Nhóm 2** – Học cải thiện (Đã có Chẩn đoán & Lộ trình lấp lỗ hổng) | `MI1142` – Kỹ thuật Hóa học (CH1 – SCHLS) |
| `sv_nhom3` | `123456` | **Nhóm 3** – Đã PASS (Chế độ duy trì 10p, Mind Map & Liên môn) | `MI1141` – Kỹ thuật Điều khiển & Tự động hóa (EE2) |
| `admin` | `admin123` | **Quản trị viên (Admin)** – Khoa Toán – Tin | Quản lý mã học phần, xác minh `MI1141Q`, thêm học liệu & xem thống kê |
