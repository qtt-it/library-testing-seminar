"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { money } from "@/lib/api";
import { logout } from "@/lib/session";
import { Member } from "@/lib/types";

const TYPE_LABEL: Record<string, string> = {
  STUDENT: "Sinh vien",
  LECTURER: "Giang vien",
  LIBRARIAN: "Thu thu",
};

const LINKS = [
  { href: "/catalog", id: "nav-catalog", label: "Danh muc sach" },
  { href: "/loans", id: "nav-loans", label: "Phieu dang muon" },
];

export function TopBar({ member }: { member: Member }) {
  const router = useRouter();
  const pathname = usePathname();

  function onLogout() {
    logout();
    // replace, khong phai push: push giu trang cu trong lich su nen nut back
    // van quay lai duoc sau khi da dang xuat.
    router.replace("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-12 max-w-5xl items-center gap-5 px-5 text-[0.8125rem] sm:gap-7">

        <Link href="/catalog" className="font-semibold tracking-tight">
          Thu vien
          <span className="hidden sm:inline"> Hoa Sen</span>
        </Link>

        <nav className="flex gap-5 sm:gap-7">
          {LINKS.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                id={l.id}
                className={
                  active
                    ? "text-foreground"
                    : "text-muted-foreground transition-colors hover:text-foreground"
                }
              >
                {/* Tren man hinh hep chi hien tu dau cho vua mot hang */}
                <span className="sm:hidden">
                  {l.href === "/catalog" ? "Danh muc" : "Phieu muon"}
                </span>
                <span className="hidden sm:inline">{l.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-4">
          <span id="unpaid-fee" className="hidden text-muted-foreground md:block">
            No phi{" "}
            <span className="font-medium text-foreground">
              {money(member.unpaidFee)}
            </span>
          </span>

          {/* Mot the duy nhat o moi co man hinh: ma thanh vien nam trong
              data-member-id nen test doc duoc du ten co bi an hay khong.
              Hai the voi hai id khac nhau se lam test hong khi cua so hep. */}
          <span id="current-member" data-member-id={member.memberId}>
            <span className="hidden lg:inline">{member.fullName}</span>
            <span className="lg:hidden">{member.memberId}</span>
          </span>

          <span id="member-type" className="hidden text-muted-foreground lg:inline">
            {TYPE_LABEL[member.type] ?? member.type}
          </span>

          <button
            type="button"
            id="btn-logout"
            onClick={onLogout}
            className="rounded-full bg-secondary px-3.5 py-1 font-medium transition-colors hover:bg-border"
          >
            Thoat
          </button>
        </div>
      </div>
    </header>
  );
}
