# Hori 1.0 – RC13 · Experience Edition

## Cập nhật RC13
- Giữ nguyên dữ liệu, schema, hệ thống OTP, Web Push, API và các phân hệ RC12.
- Menu desktop chia 5 nhóm; menu điện thoại giữ 4 nút chính và Thêm.
- Trang Hôm nay ưu tiên nhiệm vụ chưa xong và ưu tiên cao, hiển thị 4 lịch thi/sự kiện/hạn mục tiêu sắp tới. Thứ tự hiển thị không sửa thứ tự dữ liệu lưu.
- Các trang dài có nút nhảy đến từng phần, gồm mô phỏng GPA.
- Sửa icon SVG bị thay bằng ký tự sau khi render; chỉnh giao diện pastel, dark mode, typography và khoảng cách.
- Cập nhật repository test6 hiện có, giữ nguyên biến môi trường Supabase/Vercel/SMTP. Sao lưu JSON trước khi cập nhật. Không chạy lại SQL cho riêng RC13.
- 51 bài unit test đạt, hai fixture trình duyệt đạt ở 7 chiều rộng. Smoke test toàn website bị ERR_BLOCKED_BY_ADMINISTRATOR; cần nghiệm thu trên Vercel/Safari/iPhone. Không tự động kích hoạt Web Push nếu chưa cấu hình.

## Tài liệu cấu hình các phiên bản trước (tham khảo)

Bản đổi nhận diện từ FuturePath AI Pilot RC5. Giữ nguyên dữ liệu và cấu hình cũ nếu dùng cùng địa chỉ website. Đây chưa phải chứng nhận ổn định thương mại: hãy nghiệm thu trên thiết bị thật trước khi chia sẻ.

## 1. Chạy thử ngay trên MacBook (không cần tài khoản)

1. Giải nén ZIP. Mở Terminal tại thư mục chứa `index.html`.
2. Chạy `python3 -m http.server 8080` (cần Python 3). Mở `http://localhost:8080` bằng Safari/Chrome. Không mở index.html bằng file:// vì các module cần máy chủ HTTP.
3. Chọn **Dùng thử không cần tài khoản**. Thử hồ sơ, mục tiêu, kế hoạch, GPA, ngoại ngữ, báo cáo và ảnh đại diện.
4. Dữ liệu ở localhost không tự chuyển sang website Vercel; xuất bản sao JSON ở **Dữ liệu** để nhập khi cần. Bản chạy cục bộ không có API Vercel, đăng nhập cloud, AI online hoặc Web Push từ máy chủ.

## 2. Cập nhật GitHub và Vercel

- Trước khi nâng cấp website cũ, mở **Dữ liệu → Tải bản sao JSON**. Giữ bản ZIP cũ. Không xóa dữ liệu trình duyệt nếu chưa sao lưu.
- Giữ nguyên tên miền, dự án Vercel và dự án Supabase. Đưa nội dung của thư mục ZIP (index.html, các file JS/CSS, api/, schema.sql, package.json, vercel.json, manifest.json, sw.js, icons) vào thư mục gốc repository. Giữ các biến môi trường đang dùng; không commit khóa riêng. `config.json` trong ZIP để trống, API config lấy biến môi trường Vercel. Nếu bạn từng dùng cấu hình công khai trong config.json, giữ bản phù hợp hoặc chuyển sang biến môi trường.
- Vercel: chọn framework Other nếu cần; không đặt build command cho giao diện tĩnh; root directory trỏ tới thư mục có index.html. Cài dependency bằng npm cho serverless API. Deploy lại. Mở website HTTPS đã triển khai. Nếu còn thấy giao diện cũ, đóng và mở lại PWA hoặc tải lại trang sau khi service worker cập nhật; không xóa storage nếu chưa sao lưu.

## 3. Supabase: cơ sở dữ liệu và tài khoản

- Mở https://supabase.com/dashboard, chọn dự án của bạn. Trong SQL Editor, chạy toàn bộ `schema.sql`. Script tạo bảng và cập nhật các policy; không có lệnh xóa dữ liệu người dùng. Sao lưu database trước khi cập nhật schema trên dự án đã sử dụng.
- Authentication: bật Email, đặt Site URL và Redirect URLs đúng địa chỉ HTTPS Vercel của bạn. Đăng ký qua email, xác thực qua liên kết hoặc mã tùy email template của Supabase. Nếu muốn mã OTP dạng số, cấu hình email template sử dụng token theo tài liệu Supabase. Google và Apple cần cấu hình riêng nhà cung cấp OAuth, không tự hoạt động chỉ vì có nút đăng nhập.
- Nếu có người dùng ngoài nhóm thử, cấu hình SMTP phù hợp và kiểm thử email. Không dùng dữ liệu thật của người khác để thử khi chưa kiểm tra cách ly tài khoản.

## 4. Vercel: biến môi trường

Project → Settings → Environment Variables. Thêm các biến dưới đây cho Production rồi Redeploy. Không đưa bí mật vào GitHub, config.json hoặc chat.

| Biến | Giá trị |
|---|---|
| SUPABASE_URL | Project URL |
| SUPABASE_ANON_KEY | public anon key |
| SUPABASE_SERVICE_ROLE_KEY | service role key (chỉ máy chủ) |
| VAPID_PUBLIC_KEY | khóa public của Web Push |
| VAPID_PRIVATE_KEY | khóa private của Web Push (chỉ máy chủ) |
| VAPID_SUBJECT | mailto:email-quan-tri |
| CRON_SECRET | chuỗi ngẫu nhiên dài (chỉ máy chủ và scheduler) |
| OPENAI_API_KEY | tùy chọn, chỉ máy chủ |
| OPENAI_MODEL | tùy chọn, model API tương thích chat completions |
| ADMIN_USER_IDS | tùy chọn, danh sách UUID quản trị theo mã nguồn api/admin.js |

Tạo khóa VAPID nếu chưa có: tại thư mục mã nguồn chạy `npm install` và `npx web-push generate-vapid-keys`. Cần Node.js/npm. Giữ khóa VAPID cũ nếu đã đăng ký thiết bị. Tạo CRON_SECRET bằng `openssl rand -hex 32`. Không gửi khóa cho người khác. ChatGPT Plus không bao gồm chi phí OpenAI API; AI ngoại tuyến không cần API key.

## 5. Thông báo nền (bắt buộc nếu muốn nhận khi đóng app)

1. Đã chạy schema.sql, thêm VAPID và CRON_SECRET, Redeploy.
2. Cấu hình một scheduler gọi **GET https://TEN-MIEN-CUA-BAN/api/remind** mỗi phút, hoặc 5 phút nếu dịch vụ không hỗ trợ mỗi phút. Header `Authorization: Bearer <CRON_SECRET>`; tuyệt đối không truyền bí mật trong URL. Dùng Vercel Cron nếu gói của bạn hỗ trợ tần suất phù hợp, hoặc scheduler bên ngoài có header tùy chỉnh. Không bật nhiều scheduler cùng lúc. ZIP không tự tạo lịch cron để tránh tự áp đặt gói trả phí hoặc tần suất không được hỗ trợ.
3. Vào Cài đặt hoặc Nhắc nhở → **Kiểm tra cài đặt → Kiểm tra trạng thái**. Các cờ chỉ phản ánh có biến môi trường, không chứng minh khóa hoặc scheduler hợp lệ.
4. Trên iPhone iOS 16.4+ mở Safari → Chia sẻ → Thêm vào màn hình chính. Mở app từ biểu tượng, đăng nhập, vào Nhắc nhở, chọn giờ nhắc và bật thông báo, cấp quyền. MacBook cũng có thể bật trên trình duyệt hỗ trợ.
5. Tạo nhiệm vụ có giờ trong tương lai (ví dụ 15 phút tới), chọn nhắc trước 5 phút. Đảm bảo đã đồng bộ cloud, tắt giờ yên lặng để thử, đóng app và khóa màn hình. Kiểm tra Thông báo → Tải lịch sử. Nút thử cục bộ chỉ chứng minh thiết bị có thể hiển thị thông báo, không chứng minh máy chủ đã gửi.
6. Nếu không nhận: kiểm tra trạng thái scheduler (401 = secret sai, 500 = lỗi máy chủ; sent/failed trong JSON), Vercel logs, Supabase push_subscriptions và notification_history, quyền iOS, giờ yên lặng, kết nối và đồng bộ. Cửa sổ gửi nhắc nhiệm vụ là 10 phút; giao thông báo không được đảm bảo đúng phút. Provider push được giới hạn theo danh sách trong pilot-core.js (Chrome, Firefox, Apple, Windows); provider khác có thể cần bổ sung sau khi xác minh. Đăng xuất trên thiết bị sẽ hủy đăng ký push của thiết bị đó; đăng nhập lại cần bật lại nếu muốn nhận.

## 6. Nghiệm thu chạy thử

- [ ] Khách: tạo hồ sơ, hai ngoại ngữ, mục tiêu và nhiệm vụ; tải lại trang; dữ liệu vẫn còn.
- [ ] GPA: thêm học phần, dự báo, mô phỏng học cải thiện và tính điểm thi.
- [ ] Lịch: tạo nhiệm vụ trong ngày khác, kiểm tra cảnh báo trùng, nhập/xuất ICS.
- [ ] Flashcard, sổ ngoại ngữ, tìm kiếm, báo cáo CSV/PDF qua in.
- [ ] Tùy chỉnh dashboard, màu tối, ảnh đại diện, font chữ; thử trên MacBook và iPhone.
- [ ] Đăng ký/xác thực, quên mật khẩu, đăng xuất/đăng nhập lại, đồng bộ hai thiết bị.
- [ ] Tài khoản A không thấy dữ liệu riêng của B; thử nhóm gia đình chỉ với tài khoản kiểm thử.
- [ ] Sao lưu và khôi phục JSON; thử mất kết nối rồi kết nối lại; kiểm tra xung đột trước khi ghi đè.
- [ ] Web Push khi đóng app/khóa màn hình; kiểm tra giờ yên lặng và hoãn nhắc; thử đăng xuất và đăng nhập lại.
- [ ] AI online nếu đã cấu hình; kiểm tra lỗi API và quota; xem lại kế hoạch trước khi áp dụng.

## 7. Kiểm thử mã nguồn

`npm test` (Node.js 22 được dùng trong lượt kiểm thử). `node --check` cho file JS. `tests/browser-smoke.py` là kịch bản Playwright thử điều hướng, sổ ngoại ngữ, dashboard và kích thước mobile, cần Chromium/Playwright; trong môi trường tạo bản này, trình duyệt bị chặn điều hướng `ERR_BLOCKED_BY_ADMINISTRATOR` nên chưa chạy được. Xem TEST-RESULTS.txt. Không có credentials máy chủ hay iPhone thật trong môi trường này.

## 8. Giới hạn sử dụng lâu dài

Ứng dụng vẫn dùng nhiều module legacy bọc render; chưa tái cấu trúc thành framework mới. Danh mục ngành/trường và lộ trình là mẫu tham khảo; không phải dữ liệu đào tạo chính thức. Báo cáo xuất CSV và in PDF, chưa xuất XLSX/PDF định dạng riêng. ICS là nhập/xuất thủ công (bỏ qua một số lịch lặp/múi giờ), chưa đồng bộ lịch hai chiều. Chưa kiểm toán bảo mật toàn diện hoặc thử tải lớn; nên dùng cá nhân trước, thử nhiều tài khoản bằng dữ liệu giả. Chưa có kết quả kiểm thử thực tế Safari, iPhone Web Push, SMTP, OAuth, Supabase cloud hoặc AI API. Dữ liệu local không mã hóa, tránh dữ liệu nhạy cảm trên thiết bị dùng chung. Bản sao JSON chứa dữ liệu riêng; giữ an toàn. Khi xung đột, sao lưu trước khi chọn đẩy/tải cloud. Không có cam kết mức điểm chất lượng 9/10 khi chưa nghiệm thu các hạng mục thực tế.

## Cập nhật RC6

- Tên Hori, logo vector mới và bộ icon menu SVG.
- 226 mục trường/học viện tham khảo; tìm kiếm không dấu, UTT/GTA. Danh mục không phải dữ liệu tuyển sinh hiện hành và có thể bao gồm tên cũ.
- 15 nhóm năng lực, 37 câu hỏi luyện tập, giải thích đáp án và lưu lịch sử theo lĩnh vực.
- Giữ storageKey, cấu hình, bảng Supabase và giao thức sao lưu để tương thích dữ liệu cũ.
- 30/30 kiểm thử Node đạt; kiểm thử trình duyệt bị chặn ERR_BLOCKED_BY_ADMINISTRATOR. Chưa xác minh thiết bị thật.
- Nguồn danh mục: https://thuvienphapluat.vn/chinh-sach-phap-luat-moi/vn/ho-tro-phap-luat/thong-tin-huu-ich/94866/danh-sach-cac-dai-hoc-va-truong-dai-hoc-tren-ca-nuoc
- UTT: https://www.utt.edu.vn/vn/tuyensinh/tuyen-sinh/dai-hoc-chinh-quy/thong-tin-tuyen-sinh-dai-hoc-nam-2026-a16905.html


## RC8
- Mục tiêu theo hồ sơ ngành và ngoại ngữ đã lưu; không thay đổi các mục tiêu đã tạo.
- 13 chương trình tham khảo của HaUI và UTT có nguồn riêng; chọn đúng khóa và tự xác nhận số tín chỉ. Chưa có quy chế toàn bộ trường, hệ số nhập theo đề cương.
- GPA từ bảng điểm hoặc học phần đã nhập, tiến độ tín chỉ và dự báo.
- Lịch thi tạo/sửa/đánh dấu hoàn thành, nhắc trước, deadline mục tiêu. Thông báo nền vẫn cần cấu hình cũ.
- Không đổi khóa lưu trữ hay schema.

## GPA RC8
Chọn đúng bảng quy đổi và khóa trong Học tập. Có 7 bảng tham khảo có nguồn chính thức: HaUI (quy chế cũ), UTT K72, HUST 2025, NEU 2025, UTC K65, HCMUTE 2025, UEH K52 (2026). Các trường khác cần bảng tự nhập hoặc điểm hệ 4 chính thức. Không tự áp dụng theo trường khi chưa xác nhận. Học phần theo trường/ngành, năm/kỳ; các điểm cũ giữ nguyên và có nút chuyển một lần. Tự đánh dấu học phần không tính GPA và bản ghi học lại không tính tích lũy. GPA tích lũy chỉ tính dữ liệu đã nhập; bấm cập nhật hồ sơ nếu đủ dữ liệu. Không tự động xác định quy tắc học lại hoặc tải bảng điểm từ cổng trường.

## RC9 – Mô phỏng GPA theo mục tiêu

Vào **Học tập → GPA theo trường & năm học → Mô phỏng GPA & mục tiêu**. Chọn phạm vi tích lũy, năm học hoặc học kỳ; nhập GPA mục tiêu (mặc định 3,20). Các học phần có trạng thái **Chưa có điểm** trong phạm vi sẽ tự xuất hiện. Có thể bỏ chọn học phần không tính GPA hoặc thêm môn giả định. Nếu chưa nhập đầy đủ bảng điểm, chọn nguồn GPA tổng hợp và nhập GPA cùng số tín chỉ đã tính GPA (không bao gồm các môn đang dự báo).

- Xem kết quả nếu tất cả các môn còn lại đạt A, B+, B, C... theo bảng quy đổi của trường đã chọn. Nếu chưa chọn quy chế, công cụ chỉ hiển thị các mức điểm hệ 4.
- Chọn điểm dự kiến riêng cho từng môn để xem kịch bản kết hợp.
- Chọn mức điểm nền (ví dụ B) và mức điểm cao (ví dụ A). Công cụ tìm số môn ít nhất cần đạt mức cao, ưu tiên mức tăng điểm có trọng số tín chỉ lớn nhất.
- Với bảng điểm chi tiết, chọn các môn đủ điều kiện cải thiện, điểm cải thiện giả định, chính sách thay điểm/lấy điểm cao hơn/tính cả hai lần và chọn nền là GPA hiện tại hoặc GPA đã cộng dự báo. Công cụ tìm số môn cải thiện ít nhất. Phương án không nhất thiết ít tín chỉ hoặc ít công sức nhất. Chính sách học cải thiện phải tự xác nhận theo trường và khóa.
- Mục tiêu được so sánh với GPA chưa làm tròn. Mô phỏng không sửa điểm thật, không đồng bộ lên cloud; các giá trị giả định được đặt lại khi đổi phạm vi hoặc dựng lại trang. Các môn thực tế vẫn lưu như RC8.

Kiểm thử RC9: 44/44 bài Node đạt; 6 bài mới cho dự báo, tín chỉ, điểm A theo trường, mục tiêu, học cải thiện và phạm vi. Kiểm tra cú pháp JS đạt. Kiểm thử DOM riêng của công cụ trên Chromium (fixture, kích thước mobile) đạt; kiểm thử toàn ứng dụng vẫn bị chặn điều hướng `ERR_BLOCKED_BY_ADMINISTRATOR`. Chưa kiểm thử dịch vụ thật hoặc thông báo iPhone. Không cần schema SQL mới; cập nhật trên cùng GitHub/Vercel, sao lưu trước.

## RC10 – Mô phỏng học kỳ, cả năm và tốt nghiệp
- Học tập → Mô phỏng GPA & mục tiêu → Phạm vi: Cuối học kỳ, Cuối năm học, GPA tốt nghiệp hoặc Tích lũy (các môn đã nhập).
- Chọn năm/kỳ; bảng điểm đã nhập tự lấy đúng phạm vi. Có thể nhập GPA và tín chỉ tổng hợp của phạm vi tương ứng. Với tốt nghiệp, nút Lấy GPA & TC từ tiến độ đã lưu lấy điểm hiện tại và mục tiêu, nhưng không tự giả định tất cả tín chỉ còn lại đều tính GPA.
- Điền tổng TC còn lại **tính GPA**, bao gồm cả môn đã liệt kê. Chưa có danh sách môn thì dự báo full A/B+/B và GPA cần đạt vẫn tính trên tổng tín chỉ. Để tính số môn tối thiểu, nhập từng môn hoặc thêm nhóm môn cùng số tín chỉ. TC chưa phân môn dùng mức điểm dự kiến riêng; số môn tối thiểu chỉ tính trên các môn có tên và tín chỉ cụ thể.
- Dự báo từng kỳ từ các môn đã nhập, phối hợp điểm, học cải thiện và lưu kịch bản riêng theo trường/ngành/phạm vi. Nhấn Lưu kịch bản trước khi rời trang; không thay đổi bảng điểm thật. Chọn đúng quy chế học cải thiện của trường.
- 48/48 bài Node và kiểm thử DOM mô phỏng riêng trên Chromium đạt. Kiểm thử tích hợp toàn website/Supabase/iPhone chưa được xác nhận. Không đổi schema hay thông số Web Push. Sao lưu trước khi cập nhật repository hiện tại.


## RC12 — Adaptive workspace
- Desktop từ 901px: giữ sidebar đầy đủ, bố cục dashboard 4 thẻ trên màn hình rộng; từ 901–1199px sidebar gọn và dashboard 2 cột.
- Điện thoại/tablet đến 900px: thanh Hôm nay / Lịch / Học tập / Mục tiêu / Thêm; menu riêng có nhóm chức năng và tìm kiếm tiếng Việt không dấu, có Cài ứng dụng và Chia sẻ.
- Tối ưu biểu mẫu màn hình nhỏ, vùng an toàn iPhone, lịch tháng, cuộn bảng GPA, Dark Mode và điều khiển bàn phím.
- Giữ nguyên đăng nhập email/OTP; không có nút Google/Apple. Không đổi schema, cấu hình Supabase, SMTP hoặc khóa lưu dữ liệu.
- Cập nhật toàn bộ mã nguồn lên repo test6, redeploy nếu cần; mở lại URL Production. Sao lưu trước khi cập nhật.
- Kiểm thử: 48/48 bài Node, DOM riêng responsive 7 kích thước và DOM riêng GPA trên Chromium đạt. Full-site browser bị ERR_BLOCKED_BY_ADMINISTRATOR; chưa nghiệm thu Safari/iPhone thật hoặc thông báo nền.
