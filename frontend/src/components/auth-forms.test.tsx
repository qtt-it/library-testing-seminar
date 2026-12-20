import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import viMessages from "../../../libs/i18n/vi.json";

const { push, login, register } = vi.hoisted(() => ({
  push: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: vi.fn(), refresh: vi.fn() }),
}));
vi.mock("@/lib/api", () => ({
  login,
  register,
  RequestError: class RequestError extends Error {},
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";

function renderWithMessages(component: ReactNode) {
  return render(
    <NextIntlClientProvider locale="vi" messages={viMessages}>
      {component}
    </NextIntlClientProvider>,
  );
}

describe("authentication form components", () => {
  it("login sends the username-or-email identifier and redirects after its member prop arrives", async () => {
    login.mockResolvedValue({
      memberId: "SV001",
      fullName: "Quan Trung Thanh",
      type: "STUDENT",
      borrowedCount: 0,
      unpaidFee: 0,
      locked: false,
    });
    const user = userEvent.setup();
    renderWithMessages(<LoginForm />);

    await user.type(
      screen.getByLabelText("Username hoặc email"),
      "reader@hoasen.edu.vn",
    );
    await user.type(screen.getByLabelText("Mật khẩu"), "password1");
    await user.click(screen.getByRole("button", { name: "Đăng nhập" }));

    await waitFor(() =>
      expect(login).toHaveBeenCalledWith("reader@hoasen.edu.vn", "password1"),
    );
    await waitFor(() => expect(push).toHaveBeenCalledWith("/catalog"));
  });

  it("register exposes its written conventions and marks invalid props locally", async () => {
    const user = userEvent.setup();
    renderWithMessages(<RegisterForm />);
    expect(
      screen.getByText(
        "3–30 ký tự: chữ cái, số, dấu chấm, gạch dưới hoặc gạch ngang.",
      ),
    ).toBeVisible();
    expect(
      screen.getByText(
        "8–64 ký tự. Không dùng mật khẩu đã chia sẻ với người khác.",
      ),
    ).toBeVisible();

    await user.type(screen.getByLabelText("Họ và tên"), "A");
    await user.type(screen.getByLabelText("Username"), "!");
    await user.type(screen.getByLabelText("Email"), "wrong");
    await user.type(screen.getByLabelText("Mật khẩu"), "short");
    await user.click(screen.getByRole("button", { name: "Tạo tài khoản" }));

    expect(register).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Kiểm tra lại các trường được đánh dấu",
    );
    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("fills an explicitly labelled demo account without submitting it", async () => {
    const user = userEvent.setup();
    renderWithMessages(<LoginForm />);

    await user.click(screen.getByText("Tài khoản thử nhanh"));
    await user.click(screen.getByRole("button", { name: /Thủ thư TT001/ }));

    expect(screen.getByLabelText("Username hoặc email")).toHaveValue("TT001");
    expect(screen.getByLabelText("Mật khẩu")).toHaveValue("123456");
    expect(login).not.toHaveBeenCalled();
  });
});
