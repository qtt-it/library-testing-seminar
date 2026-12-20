import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";

import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE } from "./config";
import en from "../../../libs/i18n/en.json";
import vi from "../../../libs/i18n/vi.json";

// Cung mot bo JSON nay duoc Spring Boot dong goi vao classpath. Khong de
// frontend va backend tu viet lai chuoi loi nghiep vu roi bi lech ban dich.
const messages = { en, vi };

/**
 * Ngon ngu duoc giu trong cookie chu khong nam tren duong dan.
 *
 * Lam vay thi dia chi cua moi man hinh chi co mot ban, khong sinh them
 * /vi/... va /en/..., nen cac test Selenium dang co khong phai sua. Doi lai
 * la khong co URL rieng cho tung ngon ngu de chia se, chap nhan duoc voi
 * mot he thong phai dang nhap moi dung.
 */
export default getRequestConfig(async () => {
  const store = await cookies();
  const saved = store.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(saved) ? saved : DEFAULT_LOCALE;

  return {
    locale,
    messages: messages[locale],
  };
});
