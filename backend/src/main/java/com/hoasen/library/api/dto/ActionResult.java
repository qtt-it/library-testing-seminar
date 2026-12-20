package com.hoasen.library.api.dto;

import java.time.LocalDate;

/** Ket qua mot thao tac nghiep vu, kem ly do khi bi tu choi. */
public record ActionResult(boolean ok, String reason, Integer addedDays, LocalDate dueDate) {

  public static ActionResult allowed() {
    return new ActionResult(true, "", null, null);
  }

  /** Renewal is the only action that changes an immediately useful date. */
  public static ActionResult renewed(int addedDays, LocalDate dueDate) {
    return new ActionResult(true, "", addedDays, dueDate);
  }

  public static ActionResult refused(String reason) {
    return new ActionResult(false, reason, null, null);
  }
}
