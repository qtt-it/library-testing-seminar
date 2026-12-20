# Library Testing Seminar

Seminar mon Kiem thu phan mem (IT207DL01) - Dai hoc Hoa Sen.

De tai 17: Sharma & Angmo (2014), "Web based Automation Testing and Tools".

Sinh vien: Quan Trung Thanh - 22503634

Tai lieu ky thuat chi tiet (kien truc, convention FE/BE, nghiep vu, API va chien luoc test) nam tai [docs/](docs/README.md).

---

## Noi dung

Kiem thu don vi hop trang cho he thong muon sach thu vien:

| Bai giang | Noi dung | Nam o dau |
|-----------|----------|-----------|
| Bai 7 | Hop trang: statement & branch coverage, bieu do luong | `src/test/.../whitebox/` |
| Bai 4, 5, 6 | Gia tri bien, bang quyet dinh, chuyen trang thai | `src/test/.../blackbox/` |
| Bai 8 | Kiem thu don vi, stub va driver | `src/test/.../stub/` |
| Bai 9 | Lap tai lieu kiem tra | `docs/` + Jira |
| Bai 11, 12 | Go roi va kiem thu hoi quy | Lich su commit + Jira |

## Cong cu

| Cong cu | Vai tro | Can cu |
|---------|---------|--------|
| NetBeans | IDE | De cuong muc G.3 |
| JUnit 5 | Viet unit test | CLO2.2 Unit-test |
| JaCoCo | Do do bao phu | Bai 7 |
| Maven | Tai thu vien, chay test bang mot lenh | CLO2.2 Automation |
| Spring Boot | Lop REST boc quanh phan nghiep vu | de co giao dien cho Selenium chay len |
| PostgreSQL + Flyway | CSDL va migration | du lieu that thay vi bien trong bo nho |
| Next.js | Giao dien, la phan mem duoc kiem thu | - |
| Selenium WebDriver | Kiem thu giao dien | Bang IV cua bai bao so 17 |
| Selenium Grid | Chay nhieu trinh duyet cung luc | Bang IV cua bai bao so 17 |
| Vitest + Testing Library | Test utility va component React theo props | Frontend unit/component |
| Prettier + Spotless | Kiem tra format TypeScript/React va Java | CI quality gate |
| Docker Compose | Dung ca he thong bang mot lenh | de CI chay duoc test giao dien |
| GitHub Actions | CI tu chay test moi lan day ma | CLO2.2 Automation |
| Jira | Quan ly story, test case, phieu loi | CLO2.1 |

---

## Chay thu

### Chi chay unit test

Can Java 17 va Maven. Khong can Docker.

```bash
cd backend
mvn test
```

Lenh nay bien dich, chay unit test, do do bao phu va xuat bao cao ra
`backend/target/site/jacoco/index.html`.

Neu may co nhieu ban Java, ep dung ban 17: JaCoCo 0.8.12 chua doc duoc
bytecode cua Java 24 tro len va se bao `Unsupported class file major version`.

```bash
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
```

### Dung ca he thong

```bash
docker compose up -d --build
```

Sau chung mot phut:

| Dia chi | La gi |
|---------|-------|
| http://localhost:3000 | giao dien |
| http://localhost:8080/api/books | API |
| http://localhost:4444 | bang dieu khien Selenium Grid |

Neu may dang chay thu khac o nhung cong do, tao file `.env` canh
`docker-compose.yml` va dat lai:

```
DB_PORT=5433
API_PORT=8081
WEB_PORT=3001
```

Trinh duyet luon goi `/api` cung origin. Next.js proxy noi bo sang backend,
nen khong can nhung hostname cua Docker vao JavaScript va Selenium
hay trinh duyet that deu chay cung mot flow.

### Chay test giao dien

He thong phai dang chay truoc.

```bash
cd backend
mvn verify -Pe2e -Dsurefire.skip=true
```

Cung bo kich ban chay tren ca Chrome lan Firefox, hai trinh duyet song song
tren Grid. Dung `-Dsurefire.skip=true` chu khong phai `-DskipTests`: cai sau
tat luon Failsafe, nghia la tat dung phan test ma lenh nay can chay.

### Tai khoan thu nghiem

Mat khau tat ca deu la `123456`. Moi tai khoan dung cho mot truong hop khac
nhau, dat san trong `V2__seed_data.sql`.

| Ma | Loai | Dac diem | Dung de kiem |
|----|------|----------|--------------|
| SV001 | Sinh vien | sach dang muon 0, khong no | truong hop binh thuong |
| SV002 | Sinh vien | dang muon 3 quyen | BR-06 cham tran muon |
| SV003 | Sinh vien | no 60.000d | BR-07 no qua han muc |
| SV004 | Sinh vien | no dung 50.000d | BR-07 ngay tai bien, van muon duoc |
| GV001 | Giang vien | dang muon 4 quyen | han muc 10 quyen, va BR-04 giam gia |
| TT001 | Thu thu | khong no | phan quyen |
| SV009 | Sinh vien | tai khoan bi khoa | nhanh tu choi dau tien |

Phieu muon co san:

| Phieu | Thanh vien | Sach | Han tra | Da gia han | Dung de kiem |
|-------|-----------|------|---------|-----------|--------------|
| L001 | SV002 | B001 | 25/12/2026 | 0 | gia han thanh cong |
| L002 | SV002 | B005 | 22/12/2026 | 2 | BR-08 het luot gia han |
| L003 | SV002 | B004 | 28/12/2026 | 0 | BR-09 sach da co nguoi dat |
| L004 | SV003 | B002 | 10/12/2026 | 1 | BR-10 qua han |
| L005 | GV001 | B006 | 10/01/2027 | 0 | phieu cua giang vien |

---

## Cau truc

```
library-testing/
├── docker-compose.yml           Postgres, API, web, Selenium Grid
├── .github/workflows/ci.yml     bon lan: unit, tich hop, frontend, e2e
│
├── backend/
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/hoasen/library/
│       │   ├── model/         Book, Member, Loan - thuc the JPA
│       │   ├── service/       FeeCalculator, LoanService - luat nghiep vu
│       │   ├── application/   use case: auth, danh muc, muon-tra, phi
│       │   ├── repository/    adapter luu tru (JPA + BookRepository cho stub)
│       │   └── api/           adapter HTTP: controller + DTO
│       ├── main/resources/db/migration/   Flyway
│       └── test/java/com/hoasen/library/
│           ├── whitebox/      test thiet ke theo nhanh trong ma
│           ├── blackbox/      bang quyet dinh, chuyen trang thai, gia tri bien
│           ├── integration/   ca tang, chay voi Postgres that
│           ├── e2e/           Selenium tren Grid
│           └── stub/          FakeBookRepository
│
├── libs/i18n/                   mot nguon dich VI/EN cho Java va Next.js
├── flow-report.html             UX-flow audit tu ux-flow-skills
└── frontend/                    Next.js, la phan mem duoc kiem thu
    └── src/
        ├── app/               man hinh dang nhap, danh muc, phieu muon
        ├── components/        component dung chung
        └── lib/               goi API
```

Giao dien khong tinh lai luat nghiep vu. Moi quyet dinh deu goi xuong REST,
nen chi co mot ban luat duy nhat nam ben Java - dung ban ma JUnit dang kiem.
Backend tach theo Clean Architecture o muc thuc dung cho do an: `api` chi doi
HTTP thanh input/output; `application` dieu phoi use case va transaction;
`service` giu luat nghiep vu; `repository` la adapter luu tru. Chuoi dich
`libs/i18n` duoc ca frontend va backend doc, nen toast va API error khong the
lech ngon ngu.

Package dat theo ten mien nguoc `hoasen.edu.vn` thanh `com.hoasen`, dung
quy uoc cua Java va Maven.

---

## Quy tac nghiep vu

| Ma | Quy tac |
|----|---------|
| BR-01 | Tre 1-7 ngay: 5.000d/ngay |
| BR-02 | Tre 8-30 ngay: 7 ngay dau 5.000d/ngay, cac ngay sau 10.000d/ngay |
| BR-03 | Tre tren 30 ngay: coi nhu mat sach, phat co dinh 200.000d |
| BR-04 | Giang vien duoc giam 50% phi tre |
| BR-05 | Phi tre khong vuot tran 150.000d (tru truong hop BR-03) |
| BR-06 | Sinh vien muon toi da 3 cuon, giang vien 10 cuon |
| BR-07 | No phi tren 50.000d thi khong duoc muon tiep |
| BR-08 | Moi phieu gia han toi da 2 lan, moi lan 7 ngay |
| BR-09 | Sach dang co nguoi dat cho thi khong cho gia han |
| BR-10 | Phieu da qua han thi khong cho gia han |

---

## Quan ly cong viec tren Jira

Project **SEM** tren `quantrungthanh73.atlassian.net`.

### Cau truc

```
EPIC  SEM-1   Kiem thu he thong muon sach
├── STORY  SEM-2   Tinh phi tre han
│   └── SUB-TASK   WB-01..WB-05, FEE-01..FEE-07
├── STORY  SEM-3   Kiem tra dieu kien muon
├── STORY  SEM-4   Gia han phieu muon
└── BUG    SEM-12  Phi tre khong giam 50% cho giang vien
```

### Quy uoc dat ten

| Loai | Quy uoc | Vi du |
|------|---------|-------|
| Tieu de bug | Mo ta trieu chung, khong bat dau bang "Sua" | `Phi tre khong giam 50% cho giang vien` |
| Nhanh Git | `bugfix/SEM-12-mo-ta-ngan` | `bugfix/SEM-12-lecturer-discount` |
| Commit | `SEM-12: Cau mo ta o the menh lenh` | `SEM-12: Apply lecturer discount` |
| Ten test | Mo ta hanh vi, tieng Anh | `lecturerPaysHalfTheFee()` |

Noi dung phieu viet bang tieng Viet vi nguoi doc la giang vien. Ma nguon,
commit va ten test viet tieng Anh theo quy uoc Java.

### Vong doi mot phieu loi

| # | Buoc | Bang chung de lai |
|---|------|-------------------|
| 1 | Phat hien qua bao cao do bao phu | Anh JaCoCo |
| 2 | Mo phieu bug voi du buoc tai hien | Phieu Jira |
| 3 | Phan loai muc do, dua vao sprint | Lich su phieu |
| 4 | Tao nhanh `bugfix/...` | Ten nhanh Git |
| 5 | Viet test tai hien, test do | Anh test do |
| 6 | Sua ma, test xanh | Diff + anh test xanh |
| 7 | Chay lai toan bo, khong vo gi | Ket qua CI |
| 8 | Dong phieu kem so do bao phu truoc/sau | Binh luan Jira |

---

## Trang thai hien tai

| Hang muc | Tinh trang |
|----------|------------|
| Project Maven + JUnit + JaCoCo | Xong |
| `calculateLateFee()` | Xong |
| Test hop trang WB-01..WB-04 | Xong, 4/4 xanh |
| **Branch coverage** | **75% - con 3 nhanh chua phu** |
| CI GitHub Actions | Xong, chay 26 giay |
| `canBorrow()`, `renewLoan()` | Xong, chua co test |
| Test hop den | Chua lam |
| Bug SEM-12 | Chua mo phieu |
