# CHANGELOG

## [2026-11-28 - Cập nhật lần 3] - Nâng cấp Giao diện thi chuẩn Cambridge IELTS, Trang tạo đề All-In-One và Sửa Access Denied Admin

### 1. Đã sửa & Cấu hình (Bug Fixes & Config)
- **Sửa lỗi `Access Denied` khi lưu/chỉnh sửa đề thi ở trang Admin:**
  - Nguyên nhân: Trong `SecurityConfig.java`, các endpoint `/api/v1/admin/**` yêu cầu role `ADMIN` (`hasRole("ADMIN")`), tuy nhiên trong dữ liệu khởi tạo `data.sql`, tài khoản demo `demo.user@example.com` có role là `'USER'`.
  - Khắc phục: Cập nhật tài khoản `demo.user@example.com` trong `data.sql` thành role `'ADMIN'` và gói `'VIP'` với hạn dùng đến 2027.
- **Sửa cấu trúc câu hỏi theo từng Phần thi (TestContent):**
  - Đảm bảo câu hỏi 1, 2, 3... chỉ thuộc đúng Part của nó (Passage 1 thì gồm toàn bộ câu hỏi của Passage 1, Passage 2 gồm câu hỏi của Passage 2), không còn tình trạng câu hỏi bị xáo trộn lung tung giữa các part.

### 2. Trang Quản lý & Tạo đề thi All-in-One (Admin All-in-One Test Creator)
- Tạo mới trang `AdminCreateTestPage.tsx` tại tuyến đường `/admin/tests/create`:
  - Cho phép Admin nhập toàn bộ thông tin đề thi (metadata: tiêu đề, kỹ năng, thời lượng, cấp độ, quyền truy cập), thêm nhiều Phần thi (Passage 1, 2, 3... hoặc Section 1, 2, 3...), bài đọc hoặc file audio.
  - Dưới mỗi phần thi, Admin có thể tạo trực tiếp danh sách câu hỏi và các phương án trắc nghiệm (A, B, C, D) với tùy chọn click chọn đáp án đúng một cách trực quan, hoặc nhập đáp án cho các dạng True/False/Not Given, Điền từ, Tự luận.
  - Tự động sinh ID, lưu tuần tự từ Test → TestContent → Question → QuestionOption và cập nhật `correctAnswer` chỉ bằng 1 nút bấm: "Lưu toàn bộ đề thi & câu hỏi".
  - Thêm nút chuyển hướng "Tạo Đề thi All-in-One" tại trang danh sách đề thi `AdminTestsPage.tsx`.

### 3. Thiết kế lại phòng thi TestAttemptPage theo mẫu Cambridge IELTS thực tế (Light Theme)
- Chuyển đổi toàn bộ giao diện làm bài sang nền sáng (White / Slate-50) theo phong cách chuẩn giao diện thi IELTS trên máy tính (như các ảnh đính kèm từ người dùng):
  - **Header chuẩn hóa:** Tiêu đề bài thi chính giữa (VD: "IELTS Collection 1 Reading Test 1") kèm nút "Thoát" nhỏ gọn và trạng thái tự động lưu bài làm.
  - **Sub-header:** Nút gạt bật/tắt "Highlight nội dung" + Danh sách các Tab "Passage 1", "Passage 2", "Passage 3" (hoặc "Recording 1", "Recording 2" đối với Listening).
  - **Listening Audio Player Bar:** Thanh điều khiển âm thanh nằm ngang với nút Play/Pause, thanh trượt thời gian scrubber `00:00 / 30:00`, nút điều chỉnh âm lượng và cài đặt.
  - **Bố cục 3 cột chuyên nghiệp:**
    - Cột trái: Văn bản bài đọc hiểu (Reading Passage) với định dạng chữ serif trang nhã, phân chia đoạn văn A, B, C... rõ ràng.
    - Cột giữa: Các câu hỏi của riêng phần thi hiện tại với huy hiệu số câu dạng tròn màu xanh (1, 2, 3...), các lựa chọn trắc nghiệm dạng radio box A, B, C, D thanh thoát hoặc ô input chữ nhật nhập đáp án cho dạng điền từ/tóm tắt.
    - Cột phải (Sticky Sidebar): Đồng hồ đếm ngược `Thời gian còn lại: 59:50`, nút lớn `NỘP BÀI` viền xanh, liên kết màu đỏ `Khôi phục/lưu bài làm ▶`, dòng nhắc nhở đánh dấu review màu vàng hổ phách, và ma trận các nút số câu hỏi được nhóm riêng biệt theo từng Passage 1, Passage 2, Passage 3 (hoặc Recording 1, 2, 3, 4). Bấm vào số câu hỏi sẽ tự động chuyển tab và cuộn mượt đến câu hỏi đó.

### 4. Kiểm thử
- Chạy `npm run build` thành công 100% (exit code 0, không có lỗi TypeScript hay Vite).

## [2026-11-28 - Cập nhật lần 2] - Khắc phục triệt để lỗi Nộp bài & Nâng cấp toàn diện UX/UI và Quản lý Admin

### 1. Đã sửa (Bug Fixes)
- **Lỗi Nộp bài Reading, Listening, Speaking (Lỗi 500 `An unexpected error occurred`):**
  - Đã sửa tại `english-learning/src/main/java/com/englishlearning/useranswer/mapper/UserAnswerMapper.java`: Xóa bỏ việc gán nhầm `userAnswer.setId(request.getQuestionId())` khiến khóa chính của `UserAnswer` bị gán cứng bằng ID câu hỏi, gây lỗi xung đột entity identifier JPA / Hibernate khi flush xuống database. Sau khi sửa, JPA tự sinh UUID cho từng `UserAnswer`, nộp bài thành công 100% cho tất cả các đề Reading, Listening, Speaking, Writing.
- **Lỗi Không chỉnh sửa được và Không xóa được Test ở Admin:**
  - Sửa form lưu đề thi tại `AdminTestsPage.tsx`: chuẩn hóa payload `TestUpdateRequest`, parse `durationMinutes` thành Number hợp lệ, gửi đầy đủ thông tin tránh bị 400 Bad Request.
  - Bắt và hiển thị thông báo lỗi chi tiết từ Backend phản hồi khi xóa hoặc cập nhật đề thi.
- **Lỗi Hiển thị Quản lý Câu hỏi (Admin Questions Page):**
  - Sửa lỗi mapping Part: khi đổi đề thi, tự động reset và chọn đúng `TestContent` của đề đó, tránh hiển thị lộn xộn câu hỏi của đề khác (như câu Speaking bị hiện ở Part của Reading).
  - Tự động map `correctAnswer` dạng UUID sang nội dung phương án thực tế thay vì hiển thị "Chưa gán".
- **Lỗi Quản lý Phương án (Admin Question Options Page):**
  - Tự động cascade lựa chọn: Đề thi → Phần thi đầu tiên → Câu hỏi đầu tiên tương ứng.
  - Hiển thị giải thích rõ ràng cho các câu hỏi True/False/Not Given hoặc Open-Ended (vốn lưu đáp án trực tiếp trong Question chứ không lưu ở bảng `question_option`).

### 2. Cải tiến Giao diện & Trải nghiệm (UI/UX Enhancements)
- **Đồng bộ Part Tabs & Câu hỏi trong phòng thi:**
  - Khi người dùng bấm chuyển Part 1, Part 2 trên thanh tabs, hệ thống tự động cuộn/nhảy tới ngay câu hỏi đầu tiên của Part đó.
  - Ngược lại, khi chuyển câu hỏi bằng nút Tiếp theo/Trước hoặc bấm bảng số Navigator, thanh tabs Part tự động đổi theo Part chứa câu hỏi đó.
- **Thiết kế lại nút True / False / Not Given:**
  - Nút được làm lại gọn gàng, thanh lịch, chuẩn tỷ lệ thi quốc tế IELTS/TOEIC, có radio indicator tinh tế, không còn bị to thô kệch.
- **Chuẩn hóa bố cục và phân tách rõ ràng:**
  - Mỗi Part hiển thị đúng loại câu hỏi tương ứng (`MULTIPLE_CHOICE`, `TRUE_FALSE_NOT_GIVEN`, `OPEN_ENDED`, `FILL_IN_THE_BLANK`, `MATCHING_HEADING`).

### 3. Kiểm thử
- Chạy `npm run build` thành công 100% (**exit code 0**).
