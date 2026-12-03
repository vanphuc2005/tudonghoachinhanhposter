# Poster AI Editor – Quốc Việt

Ứng dụng tạo poster sản phẩm tự động chuẩn nhận diện Quốc Việt Computer & Technology:
- Tải ảnh sản phẩm + poster mẫu Quốc Việt + logo thương hiệu chính hãng.
- Tự động đồng bộ tên sản phẩm, slogan, thông số kỹ thuật sang prompt đồ họa quảng cáo chuyên nghiệp.
- Tạo ảnh sắc nét độc quyền bằng **Hugging Face Inference API** (FLUX.1 Schnell, FLUX.1 Dev, Stable Diffusion XL, SD 3.5).

## Cài đặt & Sử dụng

1. **Cài đặt thư viện:**
   ```bash
   npm install
   ```

2. **Cấu hình Token Hugging Face (Miễn phí):**
   - Vào [Hugging Face Access Tokens](https://huggingface.co/settings/tokens) và tạo token mới (chọn **Role: Read** - Miễn phí 100%, không cần thẻ Visa/Mastercard).
   - Dán token vào file `.env`:
     ```env
     HF_TOKEN=hf_...
     HF_MODEL=black-forest-labs/FLUX.1-schnell
     PORT=3000
     ```
   *(Hoặc bạn có thể dán trực tiếp Access Token ngay trên giao diện web ở Bước 4).*

3. **Chạy ứng dụng:**
   ```bash
   npm start
   ```
   Mở trình duyệt: `http://localhost:3000`

## Mô hình Hugging Face hỗ trợ
- **FLUX.1 Schnell (`black-forest-labs/FLUX.1-schnell`):** Thế hệ mô hình hình ảnh mới nhất, tốc độ tạo siêu nhanh, chi tiết chân thực cao (Khuyên dùng).
- **FLUX.1 Dev (`black-forest-labs/FLUX.1-dev`):** Phiên bản chất lượng cao của FLUX.
- **Stable Diffusion XL (`stabilityai/stable-diffusion-xl-base-1.0`):** Mô hình SDXL 1.0 tiêu chuẩn công nghiệp.
- **Stable Diffusion 3.5 Large (`stabilityai/stable-diffusion-3.5-large`):** Mô hình SD 3.5 thế hệ mới từ Stability AI.
