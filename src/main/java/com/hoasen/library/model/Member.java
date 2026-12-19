package com.hoasen.library.model;

public class Member {

    private String maTV;
    private String hoTen;
    private LoaiTV loaiTV;
    private int soSachDangMuon;
    private double phiChuaTra;
    private boolean biKhoa;

    public Member(String maTV, String hoTen, LoaiTV loaiTV) {
        this.maTV = maTV;
        this.hoTen = hoTen;
        this.loaiTV = loaiTV;
        this.soSachDangMuon = 0;
        this.phiChuaTra = 0;
        this.biKhoa = false;
    }

    public String getMaTV() { return maTV; }
    public String getHoTen() { return hoTen; }
    public LoaiTV getLoaiTV() { return loaiTV; }

    public int getSoSachDangMuon() { return soSachDangMuon; }
    public void setSoSachDangMuon(int n) { this.soSachDangMuon = n; }

    public double getPhiChuaTra() { return phiChuaTra; }
    public void setPhiChuaTra(double p) { this.phiChuaTra = p; }

    public boolean isBiKhoa() { return biKhoa; }
    public void setBiKhoa(boolean b) { this.biKhoa = b; }
}
