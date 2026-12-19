package com.hoasen.library.e2e;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.ExpectedConditions;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * The scenarios themselves, written once and run on every browser the
 * subclasses pin. Each one drives the real screen and reads what a person
 * would read, so it proves the rule reaches the user and not merely the
 * service: the unit tests already cover the service.
 */
abstract class LibraryScenarios extends GridTestBase {

    // --- sign in ---

    @Test
    @DisplayName("a member signs in and lands on the catalogue")
    void signInSucceeds() {
        signIn("SV001", "123456");

        assertEquals("SV001",
                driver.findElement(By.id("current-member"))
                        .getAttribute("data-member-id"));
        assertEquals("Sinh vien", textOf("member-type"));
    }

    @Test
    @DisplayName("a wrong password keeps the member on the sign-in page")
    void wrongPasswordShowsAnError() {
        driver.get(BASE_URL);

        waitFor("member-id").sendKeys("SV001");
        driver.findElement(By.id("password")).sendKeys("sai-mat-khau");
        driver.findElement(By.id("btn-login")).click();

        assertTrue(textOf("login-error").contains("khong dung"));
        // and the catalogue was never reached
        assertTrue(driver.findElements(By.id("book-table")).isEmpty());
    }

    @Test
    @DisplayName("an empty form is refused before anything is sent")
    void emptyFormIsRefused() {
        driver.get(BASE_URL);
        waitFor("btn-login").click();

        assertTrue(textOf("login-error").contains("Vui long nhap"));
    }

    // --- borrowing ---

    @Test
    @DisplayName("a member at the borrow limit is told why they are refused")
    void memberAtTheLimitSeesTheReason() {
        signIn("SV002", "123456");

        driver.findElement(By.id("btn-borrow-B001")).click();

        assertTrue(textOf("borrow-error").contains("toi da 3 quyen"));
    }

    @Test
    @DisplayName("a member in debt is told to pay first")
    void memberInDebtSeesTheReason() {
        signIn("SV003", "123456");

        driver.findElement(By.id("btn-borrow-B001")).click();

        assertTrue(textOf("borrow-error").contains("No phi"));
    }

    @Test
    @DisplayName("a locked account is refused at the catalogue")
    void lockedAccountIsRefused() {
        signIn("SV009", "123456");

        driver.findElement(By.id("btn-borrow-B001")).click();

        assertTrue(textOf("borrow-error").contains("bi khoa"));
    }

    @Test
    @DisplayName("a title with no copies left is shown as unavailable")
    void soldOutTitleIsMarked() {
        signIn("SV001", "123456");

        String row = driver.findElement(By.id("book-row-B003")).getText();
        assertTrue(row.contains("Het ban"), "expected the sold-out badge in: " + row);
    }

    // --- renewal ---

    @Test
    @DisplayName("a loan out of renewals is refused on the screen")
    void renewalLimitIsEnforcedOnScreen() {
        signIn("SV002", "123456");

        driver.findElement(By.id("nav-loans")).click();
        waitFor("loan-table");

        driver.findElement(By.id("btn-renew-L002")).click();

        assertTrue(textOf("renew-error").contains("du 2 lan"));
    }

    @Test
    @DisplayName("a reserved title is refused on the screen")
    void reservedTitleIsRefusedOnScreen() {
        signIn("SV002", "123456");

        driver.findElement(By.id("nav-loans")).click();
        waitFor("loan-table");

        driver.findElement(By.id("btn-renew-L003")).click();

        assertTrue(textOf("renew-error").contains("dat truoc"));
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
        assertEquals("65.000d", textOf("fee-result"));
    }

    @Test
    @DisplayName("a lecturer should be quoted half, and is not")
    void lecturerIsQuotedHalf() {
        signIn("GV001", "123456");

        driver.findElement(By.id("nav-loans")).click();
        waitFor("days-late").clear();
        driver.findElement(By.id("days-late")).sendKeys("10");
        driver.findElement(By.id("btn-calc-fee")).click();

        wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("fee-result")));

        // BR-04. Red until the fee bug is fixed, same as the unit test.
        assertEquals("32.500d", textOf("fee-result"),
                "BR-04 says a lecturer pays half");
    }

    // --- sign out ---

    @Test
    @DisplayName("signing out returns to the sign-in page")
    void signOutReturnsToLogin() {
        signIn("SV001", "123456");

        driver.findElement(By.id("btn-logout")).click();

        wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("login-form")));

        // The session has to be gone, not merely the screen: a sign-out that
        // only routed away would leave the next visitor signed in. Reloading
        // and landing on the form again is what proves it.
        driver.navigate().refresh();
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("login-form")));

        assertTrue(driver.findElements(By.id("btn-logout")).isEmpty(),
                "the sign-out button belongs to the signed-in header");
    }
}
