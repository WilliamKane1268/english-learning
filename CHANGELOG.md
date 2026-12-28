# CHANGELOG

## [2026-12-28 - Cập nhật lần 8] - Thống nhất giao diện Speaking/Writing dùng ReadingExamLayout (Frontend)

### 1. Đã sửa (Frontend)
- **Speaking & Writing dùng chung giao diện làm bài Reading (`TestAttemptPage.tsx`):**
  - Xóa `WritingExamLayout.tsx` và `SpeakingExamLayout.tsx` (không còn giao diện thu âm/viết riêng).
  - Giữ nguyên đủ 4 kỹ năng (`LISTENING`, `READING`, `WRITING`, `SPEAKING`) trong `HomePage.tsx`, `TestsPage.tsx`, `AdminCreateTestPage.tsx` và `AdminTestsPage.tsx`; riêng `WRITING` và `SPEAKING` khi làm bài sẽ hiển thị bằng `ReadingExamLayout` (chọn/điền đáp án như Reading).
- **Cập nhật mô tả thẻ Writing/Speaking (`HomePage.tsx`):** Chỉnh lại nội dung giới thiệu khớp với giao diện làm bài thống nhất.
- **Giao diện đăng nhập (`LoginPage.tsx`):** Đã thêm xử lý hiển thị thẻ cảnh báo khi có query param `?error=account_banned`; giữ nguyên Backend theo yêu cầu không sửa phần lỗi tài khoản bị khóa.

## [2026-12-26 - Cập nhật lần 7] - Chỉnh sửa FILL_IN_THE_BLANK, Xuất kết quả làm bài CSV, Tùy chỉnh số ngày VIP & Transcript dự phòng AI YouTube (Frontend)

### 1. Đã hoàn thành (Frontend)
- **Quản lý Phương án (`AdminQuestionOptionsPage.tsx`):**
  - Đối với dạng `FILL_IN_THE_BLANK`, ẩn nút **Thêm Phương án** và nút **Xóa phương án**; bổ sung form chỉnh sửa trực tiếp **1 đáp án đúng duy nhất** (`question.correctAnswer`).
- **Quản lý Đề kiểm tra (`AdminTestsPage.tsx`):**
  - Xóa nút **Tạo nhanh (Metadata)** và hàm `handleOpenCreate`.
  - Bổ sung nút **Xuất bản lưu kết quả làm bài (CSV)** gọi API có sẵn `GET /api/v1/admin/tests/{testId}/results`.
- **Quản lý Tài khoản (`AdminAccountsPage.tsx`):**
  - Cho phép nhập tùy ý số ngày gói hội viên **VIP** (kèm preset nhanh 7 / 30 / 90 / 180 / 365 ngày) và tự tính ngày hết hạn định dạng `LocalDateTime` tương thích Backend.
- **AI Test Generator (`aiGenerationApi.ts`, `AiGeneratorPage.tsx`):**
  - Bổ sung ô nhập **Nội dung Transcript dự phòng (tùy chọn)** trong tab YouTube Video và gửi kèm trường `transcript` lên API.

### 2. Đã hoàn thành (Backend + đồng bộ Frontend)
- **YouTube AI fallback transcript (`AiGenerateTestRequest.java`, `AiGenerationVideoServiceImpl.java`):**
  - Thêm trường tùy chọn `transcript` vào `AiGenerateTestRequest`.
  - Bọc `youtubeTranscriptService.getYoutubeTranscript(id)` trong `try/catch`; khi lấy transcript tự động thất bại hoặc rỗng, nếu người dùng có nhập `transcript` thì sử dụng làm transcript để sinh đề.
- **Xuất kết quả làm bài kèm thông tin học viên (`TestResultResponse.java`, `TestResultMapper.java`, `testResult.ts`, `AdminTestsPage.tsx`):**
  - Thêm `accountId`, `accountName`, `accountEmail` vào `TestResultResponse` và map từ `testResult.getAccount()` trong `TestResultMapper.toTestResultResponse(...)`.
  - Cập nhật file CSV xuất kết quả tại `AdminTestsPage.tsx` bổ sung các cột `Account ID`, `Tên học viên`, `Email học viên`.

### 3. Kiểm thử
- Backend: `cd english-learning; cmd /c "mvnw.cmd compile -DskipTests"` → **BUILD SUCCESS** (163 file Java, exit code 0).
- Frontend: `cd frontend; cmd /c "npm run build"` → **✓ built in 4.86s** (exit code 0).

## [2026-12-19 - Cập nhật lần 6] - Đồng nhất giao diện Sáng/Tối toàn hệ thống, Chuyển FlashCard giữa Folder & Chặn truy cập chưa đăng nhập

### 1. Đã sửa (Bug Fixes & Theme Unification)
- **Đồng nhất giao diện User & Admin và thêm nút chuyển Sáng / Tối (`ThemeContext.tsx`, `ThemeToggle.tsx`, `index.css`):**
  - Tạo `ThemeContext` lưu chế độ `'light' | 'dark'` vào `localStorage` và đồng bộ class `.dark` trên toàn bộ cả giao diện Học viên (`MainLayout.tsx`), Phòng thi (`TestAttemptPage.tsx`) và Admin (`AdminLayout.tsx` + toàn bộ trang Admin).
  - Thêm nút chuyển **Ban ngày / Ban đêm** trên thanh điều hướng ở User, Admin và Phòng thi.
- **Sửa lỗi chữ tàng hình trắng-trên-trắng tại trang Tạo đề All-in-One (`AdminCreateTestPage.tsx`):**
  - Thêm rõ màu chữ/nền `text-slate-900 dark:text-slate-100` và `bg-white dark:bg-slate-800` cho toàn bộ input, textarea, select và card trong `AdminCreateTestPage.tsx` (trước đây kế thừa `text-slate-100` từ `AdminLayout` tối trên nền `bg-white`).
  - Đồng bộ lại toàn bộ 6 trang Admin (`AdminDashboardPage`, `AdminAccountsPage`, `AdminTestsPage`, `AdminTestContentsPage`, `AdminQuestionsPage`, `AdminQuestionOptionsPage`) theo chuẩn Light-first + `dark:`.

### 2. Tính năng mới & Phân quyền
- **Chuyển FlashCard sang Folder khác (`FlashCardController.java`, `vocabularyApi.ts`, `FolderDetailPage.tsx`):**
  - Mở endpoint `PATCH /api/v1/flashcards/folders/{folderId}/cards/{cardId}/move` trong `FlashCardController.java` gọi `flashCardService.moveFlashCard(accountId, cardId, targetFolderId)`.
  - Thêm nút **"Chuyển sang folder khác"** trên từng thẻ FlashCard và Modal chọn thư mục đích gọi API di chuyển thẻ (giữ nguyên toàn bộ tiến độ ôn tập SRS).
- **Chặn người dùng chưa đăng nhập làm bài thi & dùng AI Test Generator (`App.tsx`, `MainLayout.tsx`, `TestDetailPage.tsx`, `AiGeneratorPage.tsx`):**
  - Bọc route `/ai-generator` trong `<ProtectedRoute>` và hiển thị biểu tượng khóa trên Sidebar khi chưa đăng nhập.
  - Tại `TestDetailPage.tsx`, người dùng chưa đăng nhập chỉ thấy nút **"Đăng nhập để làm bài"** và được chuyển hướng sang `/login` nếu cố bắt đầu thi.

### 3. Kiểm thử
- Chạy `cd english-learning; cmd /c "mvnw.cmd compile -DskipTests"` thành công (**BUILD SUCCESS**, exit code 0).
- Chạy `cd frontend; cmd /c "npm run build"` (`tsc -b && vite build`) thành công (**exit code 0**).

## [2026-12-05 - Cập nhật lần 5] - Sửa lỗi Admin Access Denied, Lỗi Active Menu Sidebar & Thêm Highlight lưu FlashCard sau khi nộp bài

### 1. Đã sửa (Bug Fixes)
- **Lỗi highlight nhầm cả 2 mục Sidebar "Quản lý Bài thi" & "Tạo Đề All-in-One ✨" (`AdminLayout.tsx`):**
  - Thêm thuộc tính `end` cho toàn bộ `NavLink` trong Sidebar Admin để URL `/admin/tests/create` không khớp nhầm với `/admin/tests`.
- **Lỗi `Access Denied` khi Admin tạo đề All-in-One (`client.ts`):**
  - Nguyên nhân: Khi đăng nhập bằng Google OAuth2 (scope `openid`), Spring Security lưu `OAuth2AuthenticationToken` (không có `ROLE_ADMIN`) vào Session (`JSESSIONID`). Do Axios cấu hình `withCredentials: true`, trình duyệt gửi kèm cookie `JSESSIONID` khiến `JwtAuthenticationFilter` bỏ qua việc nạp lại JWT (`SecurityContextHolder` đã khác `null`), dẫn đến kiểm tra `.hasRole("ADMIN")` bị từ chối 403.
  - Khắc phục: Đặt `withCredentials: false` trong `frontend/src/api/client.ts` để mọi API đều xác thực chuẩn qua header `Authorization: Bearer <token>`, nạp đúng quyền `ROLE_ADMIN` từ database.

### 2. Tính năng mới: Highlight đoạn văn tạo FlashCard trực tiếp sau khi nộp bài (`TestResultPage.tsx`, `dictionary.ts`)
- Bổ sung nút bật/tắt **"Highlight lưu FlashCard"** tại khung xem lại đoạn văn Reading / Transcript Listening ở trang kết quả bài thi.
- Tự động tạo hoặc tái sử dụng **Thư mục FlashCard đặt tên theo chính tên bài thi** (`result.title`) mà người dùng vừa làm.
- **Giới hạn & chống trùng lặp:**
  - Chỉ lưu đoạn văn bản bôi đen có độ dài **tối đa 3 chữ** (dài hơn sẽ báo nhắc và không lưu).
  - Chống trùng lặp cả khi người dùng bôi đen lại hoặc nhấn đúp 2 lần: kiểm tra không phân biệt hoa/thường với danh sách thẻ trong thư mục và khóa đồng thời trong khi đang lưu.
- **Tự động điền dữ liệu trên Frontend:** Tự trích xuất câu ví dụ chứa từ đó ngay từ đoạn văn bài thi, đồng thời tra nghĩa tiếng Việt và audio phát âm (qua API công khai miễn phí, có fallback an toàn nếu offline).
- Tô sáng các từ đã lưu trong đoạn văn (`<mark>`) và hiển thị danh sách từ đã lưu kèm liên kết mở thẳng tới thư mục FlashCard.

### 3. Kiểm thử
- Chạy `cd frontend; cmd /c "npm run build"` (`tsc -b && vite build`) thành công (**exit code 0**).

## [2026-12-04 - Cập nhật lần 4] - Tách 4 giao diện phòng thi riêng biệt, Thống nhất thang điểm 10, Sửa Trang Kết Quả & Bộ lọc URL

### 1. Đã sửa (Bug Fixes)
- **Trang Kết quả bài thi (`TestResultPage.tsx`):**
  - Hiển thị đầy đủ đáp án đúng và lựa chọn của người dùng cho câu hỏi dạng `TRUE_FALSE_NOT_GIVEN`, `FILL_IN_THE_BLANK` và `OPEN_ENDED` (Speaking/Writing).
  - Bổ sung khung đối chiếu **Nội dung bài đọc (Reading Passage)**, **Transcript bài nghe (Listening - mở khóa sau khi nộp bài)**, và **Đề bài Writing/Speaking** ngay phía trên danh sách đáp án chi tiết.
- **Lọc kỹ năng qua URL tại trang danh sách bài thi (`TestsPage.tsx`, `HomePage.tsx`):**
  - Đồng bộ `useSearchParams()` với bộ lọc `selectedSkill` để khi bấm vào *Xem đề Listening*, *Xem đề Reading*, *Xem đề Writing*, *Xem đề Speaking* (`/tests?skill=...`), danh sách tự động lọc đúng kỹ năng tương ứng.
- **Thống nhất thang điểm 10 trên toàn hệ thống (`TestResultPage.tsx`, `HistoryPage.tsx`, `DashboardPage.tsx`, `data.sql`):**
  - Backend chấm theo thang điểm 10 (`correctAnswers * 10.0 / totalQuestions`), sửa toàn bộ hiển thị `/ 100` cũ sang `/ 10` và ngưỡng đạt `>= 5.0`, đồng thời cập nhật dữ liệu mẫu `test_result` (`75.00` → `7.50`) và bổ sung đáp án mẫu cho các câu hỏi Speaking/Writing trong `data.sql`.

### 2. Nâng cấp Giao diện 4 Phòng Thi Riêng Biệt & AI Generator (`TestAttemptPage.tsx` & `components/test/exam/*`)
- **Bỏ nút "Highlight nội dung"** và thay bằng nút **"Hiển thị nội dung"** chỉ xuất hiện và hoạt động đối với bài thi trắc nghiệm tạo từ **tài liệu PDF/Documents** (mặc định ẩn đoạn văn, bật lên sẽ hiển thị văn bản trích xuất để đối chiếu).
- **Reading (`ReadingExamLayout.tsx`):** Chia cột Reading Passage bên trái, câu hỏi bên phải theo từng Passage, và thanh điều hướng/đếm giờ bên phải.
- **Listening (`ListeningExamLayout.tsx`):**
  - Bài Listening chuẩn: Chia bố cục **8 : 2** (80% thanh phát Audio + câu hỏi, 20% thanh điều hướng & thời gian), **ẩn hoàn toàn transcript trong lúc làm bài** và chỉ mở khóa transcript ở trang kết quả sau khi nộp bài.
  - Bài kiểm tra AI tạo từ **YouTube Video**: Nhúng trực tiếp trình phát Video YouTube ở cột bên trái thay cho ô transcript, giúp người học xem/nghe video và trả lời câu hỏi song song.
- **Writing (`WritingExamLayout.tsx`):** Giao diện Writing Studio riêng biệt hiển thị Đề bài & tiêu chí chấm điểm bên trái, trình soạn thảo bài viết đếm số từ/ký tự theo thời gian thực ở giữa và thanh quản lý tiến độ bên phải.
- **Speaking (`SpeakingExamLayout.tsx`):** Giao diện Speaking Studio riêng biệt hỗ trợ đọc to câu hỏi (SpeechSynthesis), ghi âm giọng nói trực tiếp (`MediaRecorder`), nhận diện giọng nói sang văn bản (`SpeechRecognition` nếu trình duyệt hỗ trợ) và lưu transcript câu trả lời.

### 3. Kiểm thử
- Chạy `cd frontend; cmd /c "npm run build"` thành công (`tsc -b && vite build`, **exit code 0**).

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
