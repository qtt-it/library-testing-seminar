import { afterEach, describe, expect, it, vi } from "vitest";

import { listBooks, login, money, register } from "./api";

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);

describe("API client", () => {
  afterEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    document.cookie = "LOCALE=; Max-Age=0; path=/";
  });

  it("rounds money to whole VND and uses the correct currency symbol", () => {
    expect(money(0)).toBe("0đ");
    expect(money(32_499.5)).toBe("32.500đ");
    expect(money(65_000)).toBe("65.000đ");
  });

  it("sends the typed identifier and current locale during login", async () => {
    document.cookie = "LOCALE=en; path=/";
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ memberId: "SV001" }), { status: 200 }),
    );

    await expect(login("reader@hoasen.edu.vn", "password1")).resolves.toEqual({
      memberId: "SV001",
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/login",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          identifier: "reader@hoasen.edu.vn",
          password: "password1",
        }),
        headers: expect.any(Headers),
      }),
    );
    const options = fetchMock.mock.calls[0][1] as RequestInit;
    expect((options.headers as Headers).get("Accept-Language")).toBe("en");
  });

  it("uses page, size and trimmed search text in a catalogue request", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ items: [] }), { status: 200 }),
    );

    await listBooks(3, "  software testing  ", 50);
    expect(fetchMock.mock.calls[0][0]).toBe(
      "/api/books?page=3&size=50&query=software+testing",
    );
  });

  it("preserves server validation fields in a RequestError", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          code: "VALIDATION_ERROR",
          message: "Check the highlighted fields",
          fields: { email: "Enter a valid email address" },
        }),
        { status: 400 },
      ),
    );

    await expect(
      register({
        fullName: "Reader",
        username: "reader",
        email: "wrong",
        password: "password1",
      }),
    ).rejects.toMatchObject({
      status: 400,
      fields: { email: "Enter a valid email address" },
    });
  });
});
