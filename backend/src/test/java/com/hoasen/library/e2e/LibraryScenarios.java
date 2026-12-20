package com.hoasen.library.e2e;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.ExpectedConditions;

/**
 * The scenarios themselves, written once and run on every browser the subclasses pin. Each one
 * drives the real screen, so it proves the rule reaches the user and not merely the service: the
 * unit tests already cover the service.
 *
 * <p>Where a check is about state rather than wording it reads a data-* attribute, not the visible
 * text. The screen is translated, so asserting on "Sinh vien" would fail the moment someone
 * switches to English, and would fail again on a copy edit that changes nothing real.
 */
abstract class LibraryScenarios extends GridTestBase {

  // --- sign in ---

  @Test
  @DisplayName("a member signs in and lands on the catalogue")
  void signInSucceeds() {
    signIn("SV001", "123456");

    driver.findElement(By.id("account-menu")).click();
    waitFor("current-member");

    assertEquals(
        "SV001", driver.findElement(By.id("current-member")).getAttribute("data-member-id"));
    assertEquals(
        "STUDENT", driver.findElement(By.id("member-type")).getAttribute("data-member-type"));
  }

  @Test
  @DisplayName("a wrong password keeps the member on the sign-in page")
  void wrongPasswordShowsAnError() {
    driver.get(BASE_URL + "/login");

    waitFor("identifier").sendKeys("SV001");
    driver.findElement(By.id("password")).sendKeys("sai-mat-khau");
    driver.findElement(By.id("btn-login")).click();

    // The wording is translated, so this only asserts that the error
    // box appeared and the catalogue was never reached.
    waitFor("login-error");
    assertTrue(driver.findElements(By.id("book-table")).isEmpty());
  }

  @Test
  @DisplayName("an empty form is refused before anything is sent")
  void emptyFormIsRefused() {
    driver.get(BASE_URL + "/login");
    waitFor("btn-login").click();

    waitFor("login-error");
    assertTrue(driver.findElements(By.id("book-table")).isEmpty());
  }

  // --- borrowing ---

  @Test
  @DisplayName("a member at the borrow limit is told why they are refused")
  void memberAtTheLimitSeesTheReason() {
    signIn("SV002", "123456");

    driver.findElement(By.id("btn-borrow-B001")).click();

    assertTrue(textOf("borrow-error").contains("Đã mượn tối đa 3 quyển"));
  }

  @Test
  @DisplayName("a member in debt is told to pay first")
  void memberInDebtSeesTheReason() {
    signIn("SV003", "123456");

    driver.findElement(By.id("btn-borrow-B001")).click();

    assertTrue(textOf("borrow-error").contains("Nợ phí"));
  }

  @Test
  @DisplayName("a locked account is refused at the catalogue")
  void lockedAccountIsRefused() {
    signIn("SV009", "123456");

    driver.findElement(By.id("btn-borrow-B001")).click();

    assertTrue(textOf("borrow-error").contains("bị khóa"));
  }

  @Test
  @DisplayName("a title with no copies left is shown as unavailable")
  void soldOutTitleIsMarked() {
    signIn("SV001", "123456");

    assertEquals(
        "true",
        driver.findElement(By.id("book-row-B003")).getAttribute("data-sold-out"),
        "B003 has no copies left");
    assertEquals("0", driver.findElement(By.id("book-row-B003")).getAttribute("data-available"));
  }

  // --- renewal ---

  @Test
  @DisplayName("a loan out of renewals does not expose a misleading renew action")
  void renewalLimitHidesTheRenewAction() {
    signIn("SV002", "123456");

    driver.findElement(By.id("nav-loans")).click();
    waitFor("loan-table");

    assertTrue(driver.findElements(By.id("btn-renew-L002")).isEmpty());
    assertTrue(textOf("loan-row-L002").contains("2/2 lần"));
  }

  @Test
  @DisplayName("a reserved title is refused on the screen")
  void reservedTitleIsRefusedOnScreen() {
    signIn("SV002", "123456");

    driver.findElement(By.id("nav-loans")).click();
    waitFor("loan-table");

    // The renew button only opens a confirmation dialog; the request goes out
    // when that dialog is confirmed. Asserting straight after the first click
    // waited for an error the page had no reason to show yet.
    driver.findElement(By.id("btn-renew-L003")).click();
    waitFor("btn-renew-confirm").click();

    assertTrue(textOf("loan-error").contains("Có người đặt trước"));
  }

  // --- fees. This is where the open bug is visible to a user. ---

  @Test
  @DisplayName("a student is quoted the full late fee")
  void studentIsQuotedFullPrice() {
    signIn("SV001", "123456");

    driver.findElement(By.id("nav-loans")).click();
    waitFor("days-late").clear();
    driver.findElement(By.id("days-late")).sendKeys("10");
    driver.findElement(By.id("btn-calc-fee")).click();

    wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("fee-result")));
    assertEquals("65.000đ", textOf("fee-result"));
  }

  @Test
  @DisplayName("a lecturer is quoted half the standard late fee")
  void lecturerIsQuotedHalf() {
    signIn("GV001", "123456");

    driver.findElement(By.id("nav-loans")).click();
    waitFor("days-late").clear();
    driver.findElement(By.id("days-late")).sendKeys("10");
    driver.findElement(By.id("btn-calc-fee")).click();

    wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("fee-result")));

    // BR-04. A lecturer pays half of the standard 65,000đ fee.
    assertEquals("32.500đ", textOf("fee-result"), "BR-04 says a lecturer pays half");
  }

  // --- sign out ---

  @Test
  @DisplayName("signing out returns to the sign-in page")
  void signOutReturnsToLogin() {
    signIn("SV001", "123456");

    driver.findElement(By.id("account-menu")).click();
    driver.findElement(By.id("btn-logout")).click();

    wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("home-sign-in")));

    // The session has to be gone, not merely the screen: a sign-out that
    // only routed away would leave the next visitor signed in. Reloading
    // and landing on the public home screen again is what proves it.
    driver.navigate().refresh();
    wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("home-sign-in")));

    assertTrue(
        driver.findElements(By.id("btn-logout")).isEmpty(),
        "the sign-out button belongs to the signed-in header");
  }
}
