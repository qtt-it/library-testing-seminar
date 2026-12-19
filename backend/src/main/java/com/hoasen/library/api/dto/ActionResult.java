package com.hoasen.library.api.dto;

/** Ket qua mot thao tac nghiep vu, kem ly do khi bi tu choi. */
public record ActionResult(boolean ok, String reason) {

    public static ActionResult allowed() {
        return new ActionResult(true, "");
    }

    public static ActionResult refused(String reason) {
        return new ActionResult(false, reason);
    }
}
