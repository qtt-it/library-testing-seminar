package com.hoasen.library.model;

public class Book {

    private String maSach;
    private String tenSach;
    private int soBanCon;
    private boolean coNguoiDatCho;

    public Book(String maSach, String tenSach, int soBanCon) {
        this.maSach = maSach;
        this.tenSach = tenSach;
        this.soBanCon = soBanCon;
        this.coNguoiDatCho = false;
    }

    public String getMaSach() { return maSach; }
    public String getTenSach() { return tenSach; }

    public int getSoBanCon() { return soBanCon; }
    public void setSoBanCon(int n) { this.soBanCon = n; }

    public boolean isCoNguoiDatCho() { return coNguoiDatCho; }
    public void setCoNguoiDatCho(boolean b) { this.coNguoiDatCho = b; }
}
