package com.hoasen.library.whitebox;

import com.hoasen.library.model.LoaiTV;
import com.hoasen.library.model.Member;
import com.hoasen.library.service.FeeCalculator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * Test hop trang cho tinhPhiTre().
 * Thiet ke theo bieu do luong dieu khien, muc tieu statement coverage.
 */
public class FeeCalculatorCoverageTest {

    private FeeCalculator calc;
    private Member sv;

    @BeforeEach
    void setUp() {
        calc = new FeeCalculator();
        sv = new Member("SV001", "Nguyen Van A", LoaiTV.SINH_VIEN);
    }

    // WB-01: nut 2 nhanh dung -> return 0
    @Test
    void traDungHanThiKhongMatPhi() {
        assertEquals(0, calc.tinhPhiTre(0, sv));
    }

    // WB-02: nut 4 nhanh dung -> mat sach
    @Test
    void treQua30NgayThiTinhMatSach() {
        assertEquals(200000, calc.tinhPhiTre(40, sv));
    }

    // WB-03: nut 6 nhanh dung -> bac 1
    @Test
    void treTrongTuanDauTinhNamNghinMotNgay() {
        // 5 ngay x 5000
        assertEquals(25000, calc.tinhPhiTre(5, sv));
    }

    // WB-04: nut 6 nhanh sai -> bac 2
    @Test
    void treQuaMotTuanThiNgaySauTinhGiaCao() {
        // 7 x 5000 + 8 x 10000 = 115000
        assertEquals(115000, calc.tinhPhiTre(15, sv));
    }
}
