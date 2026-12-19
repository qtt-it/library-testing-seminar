package com.hoasen.library.service;

import com.hoasen.library.model.LoaiTV;
import com.hoasen.library.model.Member;

/**
 * Tinh phi tre han.
 * Quy tac QT-01 den QT-05 trong tai lieu nghiep vu.
 */
public class FeeCalculator {

    // QT-01: 1-7 ngay thi 5k/ngay
    public static final double PHI_NGAY_DAU = 5000;

    // QT-02: tu ngay thu 8 tro di 10k/ngay
    public static final double PHI_NGAY_SAU = 10000;

    public static final int NGUONG_BAC_1 = 7;
    public static final int NGUONG_MAT_SACH = 30;

    // QT-03
    public static final double PHI_MAT_SACH = 200000;

    // QT-05
    public static final double TRAN_PHI = 150000;

    public double tinhPhiTre(int soNgayTre, Member tv) {

        // tra dung han hoac tra som
        if (soNgayTre <= 0) {
            return 0;
        }

        // qua 30 ngay coi nhu mat sach, phat cung 200k
        // cai nay khong ap tran vi la tien den sach
        if (soNgayTre > NGUONG_MAT_SACH) {
            return PHI_MAT_SACH;
        }

        double phi;

        if (soNgayTre <= NGUONG_BAC_1) {
            phi = soNgayTre * PHI_NGAY_DAU;
        } else {
            // 7 ngay dau tinh gia thap, con lai tinh gia cao
            phi = NGUONG_BAC_1 * PHI_NGAY_DAU;
            phi = phi + (soNgayTre - NGUONG_BAC_1) * PHI_NGAY_SAU;
        }

        // QT-04: giang vien duoc giam mot nua
        if (tv != null && tv.getLoaiTV() == LoaiTV.THU_THU) {
            phi = phi / 2;
        }

        if (phi > TRAN_PHI) {
            phi = TRAN_PHI;
        }

        return phi;
    }
}
