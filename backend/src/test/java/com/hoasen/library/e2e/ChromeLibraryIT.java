package com.hoasen.library.e2e;

import org.junit.jupiter.api.DisplayName;

/** Every scenario, on the Grid's Chrome node. */
@DisplayName("Chrome")
class ChromeLibraryIT extends LibraryScenarios {

    @Override
    protected String browser() {
        return "chrome";
    }
}
