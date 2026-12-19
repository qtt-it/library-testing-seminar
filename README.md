# Library Testing Seminar

Seminar mon Kiem thu phan mem (IT207DL01) - Dai hoc Hoa Sen.

De tai 17: Sharma & Angmo (2014), "Web based Automation Testing and Tools".

Sinh vien: Quan Trung Thanh - 22503634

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
| GitHub Actions | CI tu chay test moi lan day ma | CLO2.2 Automation |
| Jira | Quan ly story, test case, phieu loi | CLO2.1 |

---

## Chay thu

Can Java 17 tro len va Maven.

```bash
mvn test
```

Lenh nay bien dich ma, chay toan bo test, do do bao phu va xuat bao cao.

Xem bao cao do bao phu:

```bash
open target/site/jacoco/index.html
```

Mo bang NetBeans: `File > Open Project`, tro vao thu muc nay. NetBeans tu
nhan dien project Maven.

---

## Cau truc

```
library-testing/
├── pom.xml                      khai bao JUnit 5 va JaCoCo
├── .github/workflows/ci.yml     GitHub Actions
└── src/
    ├── main/java/com/hoasen/library/
    │   ├── model/         Book, Member, Loan - du lieu
    │   ├── service/       FeeCalculator, LoanService - logic nghiep vu
    │   └── repository/    BookRepository (interface) - cho cam stub
    └── test/java/com/hoasen/library/
        ├── whitebox/      test thiet ke theo nhanh trong ma
        └── stub/          FakeBookRepository
```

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
