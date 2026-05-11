# Hướng Dẫn Sử Dụng - Network Tools Dashboard

Chào mừng bạn đến với công cụ quản lý mạng chuyên nghiệp. Đây là một ứng dụng web dashboard giúp bạn kiểm tra các thông số mạng nhanh chóng và chính xác.

---

## 1. Cách khởi động ứng dụng

Để khởi động ứng dụng, bạn chỉ cần thực hiện các bước sau:
1. Đảm bảo máy tính đã cài đặt **Node.js**.
2. Tìm file `run_app.bat` trong thư mục chính.
3. Nhấp đúp vào file `run_app.bat`. Một cửa sổ terminal sẽ hiện lên.
4. Khi thấy dòng chữ `Server is running on port 3001`, bạn hãy mở trình duyệt và truy cập địa chỉ:
   **http://localhost:3001**

---

## 2. Các tính năng chính

### 2.1. Thanh tiêu đề (Header)
- **Network Tools : [IP]**: Hiển thị địa chỉ IP công cộng hiện tại của bạn.
- **Refresh IP**: Cập nhật lại địa chỉ IP nếu bạn vừa thay đổi mạng hoặc VPN.
- **Chế độ Sáng/Tối**: Nhấp vào nút ☀️/🌙 để chuyển đổi giao diện theo sở thích.

### 2.2. Công cụ Ping (Ping Tool)
- Nhập địa chỉ IPv4 hoặc tên miền (ví dụ: `8.8.8.8` hoặc `google.com`).
- Nhấn **Start Ping**. Hệ thống sẽ thực hiện gửi gói tin 2 lần.
- Kết quả hiển thị trạng thái **ONLINE/OFFLINE** và độ trễ trung bình (Latency).

### 2.3. Kiểm tra tốc độ (Speed Test)
- Nhấn **Start Full Speed Test**.
- Hệ thống sẽ đo tốc độ **Tải xuống (Download)** và **Tải lên (Upload)**.
- Kết quả hiển thị theo hai đơn vị: **Mbps** và **MB/s** (tốc độ thực tế khi tải file).

### 2.4. Kiểm tra cổng (Port Checker)
- **Host**: Nhập IP hoặc tên miền cần kiểm tra.
- **Ports**: Nhập danh sách các cổng, cách nhau bằng dấu phẩy (ví dụ: `80, 443, 3389`).
- Nhấn **Check Ports**. Hệ thống sẽ liệt kê trạng thái của từng cổng:
  - **OPEN**: Cổng đang mở.
  - **CLOSED**: Cổng đang đóng.
  - **TIMEOUT**: Không nhận được phản hồi (có thể do tường lửa).

---

## 3. Một số lưu ý
- Công cụ đo tốc độ sử dụng dữ liệu mẫu để kiểm tra, vui lòng chờ trong giây lát để có kết quả chính xác nhất.
- Một số máy chủ có thể chặn yêu cầu Ping hoặc kiểm tra cổng vì lý do bảo mật.
- Luôn giữ cửa sổ terminal chạy `run_app.bat` trong khi đang sử dụng website.

---
*Chúc bạn có trải nghiệm tốt nhất với Network Tools Dashboard!*
