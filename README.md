# SmartSave · Mô phỏng kế hoạch tiết kiệm cho sinh viên

Đồ án I · Đề tài 10 · FinTech, Trường Quốc tế – ĐHQGHN

SmartSave giúp sinh viên trả lời hai câu hỏi. Mỗi tháng cần để dành bao nhiêu để kịp hạn? Với mức gửi hiện tại, bao lâu nữa mới đủ tiền? Ứng dụng hỗ trợ thử các thay đổi về thu nhập, chi tiêu và lãi suất, sau đó theo dõi tiến độ thực tế.

## Chạy thử trên Windows

1. Giải nén toàn bộ gói mã nguồn bằng **Extract All**. Giữ nguyên bảy tệp trong thư mục `public`.
2. Mở thư mục `public` và nhấp đúp `index.html` để xem giao diện bằng Chrome hoặc Edge. Muốn sửa mã, mở thư mục chứa README bằng **File → Open Folder** trong VS Code.
3. Chọn **Hướng dẫn → Dùng ví dụ 12 triệu**. Thử các thao tác trong bảng dưới đây. Để kiểm tra lưu trữ ổn định, hãy dùng bản chạy trên Vercel hoặc máy chủ cục bộ thay vì mở trực tiếp tệp HTML.

| Thao tác demo | Kết quả dự kiến |
| --- | --- |
| Mục tiêu 12 triệu, 10 tháng, chưa có vốn, lãi 0%, gửi 700.000 đồng/tháng | Cần gửi đều 1.200.000 đồng/tháng. Với mức đang chọn, sau 10 tháng có 7 triệu và đạt mục tiêu ở tháng 18. |
| Giữ ví dụ trên và chọn Thử bất ngờ. Đặt chi 1,5 triệu vào tháng 3, quỹ bằng 0 | Cuối tháng 10 có 5,5 triệu. Đạt mục tiêu ở tháng 20. |
| Đặt quỹ riêng 1,5 triệu và bật ưu tiên sử dụng quỹ | Quỹ trả toàn bộ khoản chi, số dư mục tiêu tháng 10 trở lại 7 triệu. |
| Quay lại Lập kế hoạch và lưu mục tiêu có vốn ban đầu bằng 0. Ghi nạp 700.000 đồng rồi rút 200.000 đồng | Mục tiêu của tôi hiển thị 500.000 đồng và hai giao dịch. |

## Đưa lên GitHub và Vercel bằng trình duyệt

### 1. Tạo kho mã nguồn

1. Đăng nhập [GitHub](https://github.com/) hoặc tạo tài khoản. Mở [New repository](https://github.com/new).
2. Chọn tài khoản cá nhân làm **Owner**. Đặt tên kho là `smartsave-vnuis`. Có thể chọn **Private** để giới hạn người xem kho. Khi cần chia sẻ mã với giảng viên, cấp quyền đọc riêng hoặc gửi gói mã nguồn.
3. Để trống tùy chọn tạo README, .gitignore và giấy phép. Bấm **Create repository**.
4. Trên trang kho trống, bấm **uploading an existing file**. Với kho đã có tệp, dùng **Add file → Upload files**.
5. Mở thư mục đã giải nén. Chọn cùng lúc **README.md** và **thư mục public**, kéo cả hai vào khung tải lên. Kiểm tra danh sách có `public/index.html`. Tránh kéo tệp ZIP hoặc cả thư mục cha.
6. Ghi nội dung thay đổi, ví dụ “Thêm phiên bản SmartSave đầu tiên”. Bấm **Commit changes** để lưu. Trang gốc của kho sẽ hiển thị README.md và public cạnh nhau.

### 2. Tạo website

1. Mở [Vercel New Project](https://vercel.com/new), chọn **Continue with GitHub** và hoàn tất đăng nhập. Nếu Vercel hỏi quyền đọc kho, chọn đúng kho `smartsave-vnuis`.
2. Trong **Import Git Repository**, tìm tên kho rồi bấm **Import**. Nếu không thấy kho, kiểm tra lại tài khoản GitHub và quyền của ứng dụng Vercel.
3. Đặt tên dự án. Kiểm tra cấu hình sau và bấm **Deploy**.

| Mục | Giá trị |
| --- | --- |
| Framework Preset | Other |
| Root Directory | Giữ thư mục gốc của kho, thường hiển thị ./ |
| Build Command | Để trống, không có bước biên dịch |
| Output Directory | Mặc định Vercel tự nhận public với Other. Nếu cần chỉ định, điền public. |
| Install Command | Mặc định, không cần cài thư viện |
| Environment Variables | Không cần |

4. Khi dự án triển khai thành công, mở tên miền chính thức trong **Domains**. Dán đường dẫn vào cửa sổ ẩn danh để kiểm tra việc truy cập trước khi gửi cho thầy. Mã nguồn trên GitHub và quyền xem trang Vercel là hai thiết lập riêng. Trang công khai cho phép người có đường dẫn xem các tệp web mà trình duyệt tải về.
5. Nếu gặp lỗi 404, kiểm tra `public/index.html` có đúng tên viết thường và nằm ngay dưới thư mục public của kho. Kiểm tra lại Root Directory và Output Directory. Nếu thấy yêu cầu đăng nhập, kiểm tra đường dẫn production (bản chính thức) và thiết lập bảo vệ truy cập của dự án.
6. Khi sửa một tệp, thay tệp tương ứng trong thư mục public trên GitHub. Sau khi lưu thay đổi vào nhánh triển khai chính, kiểm tra bản triển khai mới trong Vercel và chạy lại ví dụ 12 triệu.

## Cấu trúc dự án và nguyên lý hoạt động

| Tệp | Vai trò |
| --- | --- |
| public/index.html | Khung trang, điều hướng và điểm nạp mã JavaScript |
| public/style.css | Giao diện cho điện thoại và máy tính |
| public/model.js | Hồ sơ mẫu, mức gửi đều, số dư từng tháng, biến cố, kiểm thử |
| public/app.js | Xử lý nhập liệu, biểu đồ SVG, các bảng, sổ giao dịch và xuất CSV |
| public/savings.svg, public/waves.svg, public/logo.svg | Minh họa và biểu tượng |

Ứng dụng tĩnh dùng HTML, CSS và JavaScript thuần. Không cần máy chủ tính toán, API, cơ sở dữ liệu, Python hoặc Stata để chạy trang. Stata phục vụ phần phân tích khảo sát của đồ án. Các tỷ lệ khảo sát trong mục Hướng dẫn là số tổng hợp từ báo cáo v7.

- Mỗi tháng tính lãi trên số dư dương đầu tháng, rồi cộng khoản gửi ròng cuối tháng. Lãi suất tháng bằng lãi suất danh nghĩa năm chia 12.
- Với vốn ban đầu B₀, mục tiêu tại hạn G, kỳ hạn n và lãi suất tháng r dương, mức gửi đều là `[G − B₀(1+r)^n] × r / [(1+r)^n − 1]`. Khi r bằng 0, dùng `(G − B₀) / n`. Lấy tối thiểu 0 và làm tròn lên khi hiển thị.
- Khi bật điều chỉnh giá mục tiêu theo lạm phát, G tăng theo hệ số `(1 + lạm phát năm)^(n/12)`. Sức mua được tính bằng cách chia số dư danh nghĩa cho cùng hệ số tại tháng tương ứng.
- Mô hình tìm tháng đạt mục tiêu đầu tiên trong tối đa 600 tháng. Số dư âm chỉ phản ánh mức thiếu hụt, không tính lãi vay. Khoản gửi vượt ngân sách được cảnh báo và vẫn được mô phỏng theo giả định có tiền bù.
- Trong chế độ gửi cố định, giảm thu nhập ở mục Thử bất ngờ sẽ giảm khoản gửi tương ứng. Trong chế độ theo tỷ lệ, số tiền gửi phụ thuộc vào thu nhập còn lại. Quỹ khẩn cấp được theo dõi riêng.
- Mục tiêu và giao dịch dùng localStorage trên trình duyệt. Mỗi tên miền có vùng lưu riêng. Dữ liệu từ bản ChatGPT Sites hoặc tệp mở trực tiếp không tự chuyển sang Vercel. Giao dịch chỉ là ghi chép, không chuyển tiền thật.

## Kiểm chứng

Ở cuối trang, chọn **Kiểm chứng mô hình** rồi mở **Tham số của từng ca thử**. Có thể tải CSV gồm 20 phép kiểm tra và 375 tổ hợp so sánh tháng đạt mục tiêu. Bộ tham số minh họa do bản web này xây dựng theo mục 2.7, vì Bảng 4.8 của báo cáo v7 chưa cung cấp các đầu vào gốc. Khi viết báo cáo, hãy ghi rõ phiên bản và bộ tham số thực tế đã dùng. Kiểm tra phép tính và đánh giá trải nghiệm người dùng là hai công việc riêng.

Kết quả mô phỏng theo giả định của người dùng, không cam kết lợi nhuận và không phải tư vấn đầu tư.

## Tài liệu triển khai

- [GitHub · Tạo kho mã nguồn](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository)
- [GitHub · Tải tệp lên kho](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)
- [Vercel · Cấu hình cho trang tĩnh](https://vercel.com/docs/builds/configure-a-build)
