/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text */
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

vi.mock("next/image", () => ({
  default: (properties: Record<string, unknown>) => {
    const { priority, ...imageProperties } = properties;
    void priority;
    return <img {...imageProperties} />;
  },
}));
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: ReactNode;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

import { BrandLogo } from "./brand-logo";

describe("BrandLogo", () => {
  it("uses its default accessible home link", () => {
    render(<BrandLogo />);
    expect(
      screen.getByRole("link", { name: "Hoa Sen University" }),
    ).toHaveAttribute("href", "/");
    expect(
      screen.getByRole("img", { name: "Hoa Sen University" }),
    ).toHaveAttribute("src", "/hoa-sen-university-logo.png");
  });

  it("honours custom href and sizing props", () => {
    render(<BrandLogo href="/catalog" className="h-11" />);
    expect(
      screen.getByRole("link", { name: "Hoa Sen University" }),
    ).toHaveAttribute("href", "/catalog");
    expect(screen.getByRole("img", { name: "Hoa Sen University" })).toHaveClass(
      "h-11",
    );
  });
});
