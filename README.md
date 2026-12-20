# Ai hiểu cô dâu chú rể nhất?

Game cho tiệc cưới: khách quét QR, trả lời câu hỏi trên điện thoại, màn chiếu hiện bảng xếp hạng trực tiếp và công bố top 3.
Câu hỏi và kết quả nằm trong Google Sheet của bạn. Miễn phí hoàn toàn.

```
index.html          trang khách chơi (điện thoại)
screen.html         màn chiếu + nút điều khiển cho host
config.js           nơi dán URL Apps Script
app.js              phần dùng chung
apps-script/Code.gs dán vào Apps Script của Google Sheet
```

Chưa dán URL vào `config.js` thì trang chạy **chế độ thử** (câu hỏi mẫu, PIN `1234`) để xem trước.

## 1. Google Sheet + Apps Script

1. Tạo Google Sheet mới → **Tiện ích mở rộng → Apps Script**.
2. Xoá nội dung có sẵn, dán toàn bộ `apps-script/Code.gs` → **Lưu**.
3. Chọn hàm `caiDat` ở thanh trên → **Chạy** → cấp quyền (chọn tài khoản → Nâng cao → Đi tới dự án).
   Sheet sẽ có 3 trang: **CauHoi**, **CauHinh**, **KetQua**.
4. Sửa câu hỏi ở **CauHoi** (2–4 đáp án, cột “Đáp án đúng” ghi A/B/C/D). Sửa tên cô dâu, chú rể ở **CauHinh**; mã PIN đã được tạo sẵn.
5. **Triển khai → Tùy chọn triển khai mới** → loại **Ứng dụng web** → Thực thi với tư cách: **Tôi** → Ai có quyền truy cập: **Bất kỳ ai** → Triển khai.
6. Sao chép **URL ứng dụng web** (kết thúc bằng `/exec`).

## 2. Đưa trang lên GitHub Pages

1. Tạo repo **public** mới, đẩy toàn bộ thư mục này lên (GitHub Desktop như app Lịch âm).
2. Mở `config.js`, dán URL vào giữa hai dấu ngoặc kép → commit → push.
3. Repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main`, thư mục `/ (root)` → Save.
4. Sau 1–2 phút:
   - Khách: `https://<tên-github>.github.io/<tên-repo>/`
   - Màn chiếu: `https://<tên-github>.github.io/<tên-repo>/screen.html`

## 3. Chạy thử trước ngày cưới

1. Mở màn chiếu → bấm **H** (hoặc nút ⚙ góc phải) → nhập PIN → **Mở game**.
2. Quét QR bằng 2–3 điện thoại, chơi thử.
3. Xoá các hàng chơi thử trong trang **KetQua** (giữ dòng tiêu đề) → **Đóng game**.

## 4. Ngày cưới

1. Laptop nối máy chiếu, mở `screen.html`, bấm **F** để toàn màn hình.
2. Khi MC giới thiệu: **H** → PIN → **Mở game**. Khách quét QR và chơi.
3. Hết giờ: **Đóng game** → **Công bố top 3** → bấm **Space** để lật lần lượt hạng 3, 2, 1.

## Ghi chú

- Sửa câu hỏi/tên trong Sheet: có hiệu lực sau khoảng 15 giây, không cần triển khai lại. **Đừng sửa câu hỏi khi game đang mở.**
- Sửa `Code.gs`: phải **Triển khai → Quản lý triển khai → ✏️ → Phiên bản: Phiên bản mới → Triển khai** thì mới có tác dụng (URL giữ nguyên).
- Mỗi điện thoại chơi tối đa 3 lần (đổi ở dòng **Số lần chơi mỗi máy** trong **CauHinh**, 1–10). Bảng xếp hạng chỉ tính lượt điểm cao nhất của mỗi máy. Điểm: mỗi câu đúng 100 điểm + tối đa 50 điểm thưởng trả lời nhanh. Bằng điểm thì ai tổng thời gian ít hơn đứng trên.
- Nhiều khách gửi cùng lúc: trang tự gửi lại khi máy chủ bận; bài làm được giữ trên điện thoại cho đến khi gửi thành công.
- Cần Wi-Fi hoặc 4G ở nơi tổ chức.
