# TechFilm Frontend

Ứng dụng xem phim trực tuyến được xây dựng bằng **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS 4**, **Artplayer 5** và **HLS.js**.

## Cài đặt & Chạy local

```bash
npm install
npm run dev
```

Mở trình duyệt tại [http://localhost:3005](http://localhost:3005).

## Biến môi trường (`.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=TechFilm
NEXT_PUBLIC_APP_SLOGAN=Kho phim chất lượng cao
```

## Scripts

- `npm run dev` — Chạy server dev ở cổng `3005`
- `npm run build` — Build production
- `npm run start` — Chạy production ở cổng `3005`
- `npm run lint` — Kiểm tra ESLint

## Các tính năng chính

- Trang chủ, Chi tiết phim (Trailer, Gallery, Đánh giá, Bình luận trả lời lồng nhau, Báo lỗi, Playlist)
- Trình phát video HLS (Artplayer + `hls.js`) tự động fallback sang Embed, lưu tiến độ xem lên server, tự chuyển tập (`autoNext`), chế độ rạp phim (`cinema-mode`)
- Danh sách phim (`/danh-sach/[type]`, `/the-loai/[slug]`, `/quoc-gia/[slug]`, `/tim-kiem`) với bộ lọc đa tiêu chí và phân trang
- Trang diễn viên (`/dien-vien`, `/dien-vien/[slug]`)
- Trang tài khoản (`/tai-khoan`): Hồ sơ, Đổi mật khẩu, Chọn avatar, Phim yêu thích, Lịch sử xem, Danh sách phát (Playlists)
- Xác thực JWT + httpOnly cookies với tự động làm mới token (`POST /auth/refresh`)
- Boundary & SEO đầy đủ (`loading.tsx`, `error.tsx`, `not-found.tsx`, `sitemap.ts`, `robots.ts`)
