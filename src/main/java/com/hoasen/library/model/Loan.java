package com.hoasen.library.model;

import java.time.LocalDate;

// phieu muon sach
public class Loan {

    private String maPhieu;
    private String maSach;
    private String maTV;
    private LocalDate ngayMuon;
    private LocalDate ngayPhaiTra;
    private int soLanGiaHan;
    private TrangThaiPhieu trangThai;

    public Loan(String maPhieu, String maSach, String maTV, LocalDate ngayMuon, LocalDate ngayPhaiTra) {
        this.maPhieu = maPhieu;
        this.maSach = maSach;
        this.maTV = maTV;
        this.ngayMuon = ngayMuon;
        this.ngayPhaiTra = ngayPhaiTra;
        this.soLanGiaHan = 0;
        this.trangThai = TrangThaiPhieu.BORROWED;
    }

    public String getMaPhieu() { return maPhieu; }
    public String getMaSach() { return maSach; }
    public String getMaTV() { return maTV; }
    public LocalDate getNgayMuon() { return ngayMuon; }

    public LocalDate getNgayPhaiTra() { return ngayPhaiTra; }
    public void setNgayPhaiTra(LocalDate d) { this.ngayPhaiTra = d; }

    public int getSoLanGiaHan() { return soLanGiaHan; }
    public void setSoLanGiaHan(int n) { this.soLanGiaHan = n; }

    public TrangThaiPhieu getTrangThai() { return trangThai; }
    public void setTrangThai(TrangThaiPhieu t) { this.trangThai = t; }
}
