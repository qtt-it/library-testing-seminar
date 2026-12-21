# Demo Selenium IDE (`.side`)

File `thu-vien-demo.side` là một kịch bản **Selenium IDE** ghi lại luồng:
đăng nhập sinh viên → vào phiếu mượn → nhập 10 ngày trễ → bấm tính phí →
kiểm tra kết quả phí hiện ra. Đây là luồng kiểm quy tắc **BR-15 (phí trả trễ)**.

Mục đích: cho thấy **mức Selenium IDE** (ghi–phát, chạy bằng 1 lệnh CLI),
song song với mức **WebDriver + Grid** (code Java) mà đồ án dùng chính.

## Chạy cho cô xem (1 lệnh)

Cần: app frontend đang chạy ở `http://localhost:3000`, và Chrome đã cài.

```bash
# 1) Bật app (ở thư mục library-testing, cửa sổ terminal riêng)
docker compose --profile app up -d --build
# đợi tới khi http://localhost:3000 mở được

# 2) Chạy kịch bản .side bằng trình chạy chính thức của Selenium IDE
cd e2e-ide
npx -y selenium-side-runner thu-vien-demo.side
```

Lần đầu `npx` sẽ tự tải `selenium-side-runner`. Nếu máy báo thiếu
chromedriver, cài nhanh:

```bash
npm i -g chromedriver
# hoặc: brew install chromedriver
```

Kết quả mong đợi: trình duyệt Chrome tự mở, chạy 12 bước, in ra
`1 passed` ở terminal.

## Mở để xem / sửa trong Selenium IDE

Cài tiện ích **Selenium IDE** cho Chrome/Firefox → mở nó → *Open project* →
chọn `thu-vien-demo.side`. Bấm ▶ để phát lại, hoặc ⏺ để ghi thêm bước.

## So sánh với bản chính (WebDriver + Grid)

| | Selenium IDE (file này) | WebDriver + Grid (đồ án dùng) |
|---|---|---|
| Viết test | Ghi–phát, file `.side` | Code Java trong `backend/.../e2e` |
| Chạy | `npx selenium-side-runner` | `mvn verify -Pe2e` |
| Trình duyệt | 1 trình duyệt | Chrome + Firefox song song qua Grid |
| Chạy trên CI | Khó, giòn | Có, trong GitHub Actions |

> Selenium IDE tốt để demo nhanh và học; đồ án nâng lên WebDriver + Grid
> vì bảo trì được và gắn vào CI/CD.
