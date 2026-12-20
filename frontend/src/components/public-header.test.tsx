/* eslint-disable @next/next/no-html-link-for-pages */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";

import viMessages from "../../../libs/i18n/vi.json";

const { pathname } = vi.hoisted(() => ({ pathname: vi.fn(() => "/contact") }));

vi.mock("next/navigation", () => ({ usePathname: pathname }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.ComponentProps<"a">) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("@/components/brand-logo", () => ({
  BrandLogo: () => <a href="/">Hoa Sen University</a>,
}));
vi.mock("@/components/locale-switch", () => ({
  LocaleSwitch: () => <div aria-label="Ngôn ngữ">Tiếng Việt</div>,
}));

import { PublicHeader } from "./public-header";

describe("PublicHeader", () => {
  it("splits every public route into four accessible desktop menus", async () => {
    const user = userEvent.setup();
    render(
      <NextIntlClientProvider locale="vi" messages={viMessages}>
        <PublicHeader />
      </NextIntlClientProvider>,
    );

    const menus = [
      ["Khám phá", ["/", "/about", "/services", "/spaces"]],
      ["Mượn sách", ["/rules", "/services", "/faq"]],
      ["Hỗ trợ", ["/support", "/contact", "/faq"]],
      ["Về thư viện", ["/about", "/privacy", "/contact"]],
    ] as const;

    for (const [name, hrefs] of menus) {
      const trigger = screen.getByRole("button", { name });
      expect(trigger).toHaveAttribute("aria-expanded", "false");
      await user.click(trigger);
      expect(trigger).toHaveAttribute("aria-expanded", "true");
      for (const href of hrefs) {
        expect(
          screen
            .getAllByRole("link")
            .some((link) => link.getAttribute("href") === href),
        ).toBe(true);
      }
      await user.keyboard("{Escape}");
      expect(trigger).toHaveAttribute("aria-expanded", "false");
      expect(trigger).toHaveFocus();
    }
  });
});
