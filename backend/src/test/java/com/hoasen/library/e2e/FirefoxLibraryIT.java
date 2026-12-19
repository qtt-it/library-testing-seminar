package com.hoasen.library.e2e;

import org.junit.jupiter.api.DisplayName;

/**
 * The same scenarios on Firefox. Two classes rather than a parameterised
 * browser so the Grid can run them in parallel and the report names the
 * browser that failed.
 */
@DisplayName("Firefox")
class FirefoxLibraryIT extends LibraryScenarios {

    @Override
    protected String browser() {
        return "firefox";
    }
}
