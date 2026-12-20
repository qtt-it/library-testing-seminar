import { describe, expect, it } from "vitest";

import { currentMember, logout, saveSession } from "./session";
import { Member } from "./types";

const member: Member = {
  memberId: "SV001",
  fullName: "Quan Trung Thanh",
  type: "STUDENT",
  borrowedCount: 0,
  unpaidFee: 0,
  locked: false,
};

describe("session storage", () => {
  it("saves, loads and clears a complete member session", () => {
    saveSession(member);
    expect(currentMember()).toEqual(member);
    logout();
    expect(currentMember()).toBeNull();
  });

  it("does not throw when old browser data is malformed", () => {
    window.localStorage.setItem("library.session", "not-json");
    expect(currentMember()).toBeNull();
  });
});
