package com.hoasen.library.e2e;

import java.net.URL;
import java.time.Duration;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.firefox.FirefoxOptions;
import org.openqa.selenium.remote.RemoteWebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

/**
 * Shared setup for the Selenium tests.
 *
 * <p>The driver is a RemoteWebDriver pointed at Selenium Grid rather than a local browser: the hub
 * hands the session to whichever node matches the requested browser, so the same test runs on
 * Chrome and Firefox without changing. That is the whole reason Grid is here instead of a plain
 * local driver.
 *
 * <p>Both URLs come from the environment so the suite runs unchanged on a laptop and in CI, where
 * the ports are the same but the hostnames need not be.
 */
abstract class GridTestBase {

  protected static final String GRID_URL =
      System.getenv().getOrDefault("GRID_URL", "http://localhost:4444");

  protected static final String BASE_URL =
      System.getenv().getOrDefault("BASE_URL", "http://localhost:3000");

  protected WebDriver driver;
  protected WebDriverWait wait;

  /** "chrome" or "firefox". Each subclass pins one. */
  protected abstract String browser();

  @BeforeEach
  void openBrowser() throws Exception {
    URL hub = new URL(GRID_URL);

    if ("firefox".equals(browser())) {
      driver = new RemoteWebDriver(hub, new FirefoxOptions());
    } else {
      driver = new RemoteWebDriver(hub, new ChromeOptions());
    }

    // An implicit wait would fight the explicit ones below, so there is
    // none: every wait in these tests is written out.
    wait = new WebDriverWait(driver, Duration.ofSeconds(15));
  }

  @AfterEach
  void closeBrowser() {
    if (driver != null) {
      driver.quit();
    }
  }

  /* --- helpers --- */

  protected void signIn(String memberId, String password) {
    driver.get(BASE_URL + "/login");

    wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("identifier")))
        .sendKeys(memberId);
    driver.findElement(By.id("password")).sendKeys(password);
    driver.findElement(By.id("btn-login")).click();

    // the catalogue is the page sign-in lands on
    wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("book-table")));

    // Sign-in raises a success toast in the top-right corner, exactly where the
    // account button sits. Selenium refuses to click a covered element, so a
    // test that reaches for the menu straight away fails on the toast rather
    // than on anything the page got wrong. Wait for it to clear first.
    waitForToastsToClear();
  }

  /**
   * Blocks until no toast is on screen.
   *
   * <p>Toasts dismiss themselves after a few seconds. Clicking through one is not an option: the
   * click would land on the toast. Polling for their absence keeps the tests honest about what they
   * are really waiting for.
   */
  protected void waitForToastsToClear() {
    new WebDriverWait(driver, Duration.ofSeconds(15))
        .until(
            ExpectedConditions.invisibilityOfElementLocated(By.cssSelector("[data-sonner-toast]")));
  }

  protected WebElement waitFor(String id) {
    return wait.until(ExpectedConditions.visibilityOfElementLocated(By.id(id)));
  }

  protected String textOf(String id) {
    return waitFor(id).getText().trim();
  }
}
