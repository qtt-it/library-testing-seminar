import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";

import viMessages from "../../../libs/i18n/vi.json";

const { replace, logout } = vi.hoisted(() => ({
  replace: vi.fn(),
  logout: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/catalog",
  useRouter: () => ({ replace }),
}));
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.ComponentProps<"a">) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("@/components/brand-logo", () => ({
  BrandLogo: ({ href }: { href: string }) => <a href={href}>Hoa Sen</a>,
}));
vi.mock("@/components/locale-switch", () => ({
  LocaleSwitch: () => <span>Tiếng Việt</span>,
}));
vi.mock("@/lib/session", () => ({ logout }));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

import { TopBar } from "./top-bar";

const member = {
  memberId: "SV001",
  fullName: "Quan Trung Thanh",
  username: "thanh",
  email: "thanh@hoasen.edu.vn",
  type: "STUDENT" as const,
  borrowedCount: 2,
  unpaidFee: 65_000,
  locked: false,
};

function renderTopBar() {
  return render(
    <NextIntlClientProvider locale="vi" messages={viMessages}>
      <TopBar member={member} />
    </NextIntlClientProvider>,
  );
}

describe("TopBar", () => {
  it("renders the supplied member prop and exposes its financial status in the account menu", async () => {
    const user = userEvent.setup();
    renderTopBar();

    await user.click(screen.getByRole("button", { name: /Mở tài khoản/ }));
    expect(
      screen.getByText("Quan Trung Thanh", { selector: "#current-member" }),
    ).toHaveAttribute("data-member-id", "SV001");
    expect(screen.getByText("Sinh viên")).toBeVisible();
    expect(screen.getByText("65.000đ")).toBeVisible();
  });

  it("opens its public-page menu and lets the supplied session sign out", async () => {
    const user = userEvent.setup();
    renderTopBar();

    await user.click(screen.getByRole("button", { name: /Khám phá/ }));
    expect(screen.getByRole("menu")).toBeVisible();
    expect(screen.getByRole("menuitem", { name: "Liên hệ" })).toHaveAttribute(
      "href",
      "/contact",
    );

    await user.click(screen.getByRole("button", { name: /Mở tài khoản/ }));
    await user.click(screen.getByRole("menuitem", { name: "Thoát" }));
    expect(logout).toHaveBeenCalledOnce();
    expect(replace).toHaveBeenCalledWith("/");
  });
});
