package com.hoasen.library.i18n;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.util.Locale;
import java.util.Map;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

/**
 * Resolves API messages from the same JSON catalogues used by Next.js.
 *
 * <p>The browser sends Accept-Language on API calls. Vietnamese is the safe default because it is
 * the application's primary teaching locale and keeps direct API use predictable when no header is
 * supplied.
 */
@Component
public class ApiMessages {

  private static final TypeReference<Map<String, Object>> MAP = new TypeReference<>() {};

  private final Map<String, Object> vietnamese;
  private final Map<String, Object> english;

  public ApiMessages(ObjectMapper objectMapper) {
    vietnamese = read(objectMapper, "vi");
    english = read(objectMapper, "en");
  }

  public String get(String key, String acceptLanguage) {
    return get(key, acceptLanguage, Map.of());
  }

  public String get(String key, String acceptLanguage, Map<String, String> variables) {
    Object current = isEnglish(acceptLanguage) ? english : vietnamese;

    for (String segment : key.split("\\.")) {
      if (!(current instanceof Map<?, ?> map)) {
        return key;
      }
      current = map.get(segment);
    }

    if (!(current instanceof String message)) {
      return key;
    }

    for (Map.Entry<String, String> variable : variables.entrySet()) {
      message = message.replace("{" + variable.getKey() + "}", variable.getValue());
    }
    return message;
  }

  private Map<String, Object> read(ObjectMapper objectMapper, String locale) {
    try {
      return objectMapper.readValue(
          new ClassPathResource("i18n/" + locale + ".json").getInputStream(), MAP);
    } catch (IOException exception) {
      throw new IllegalStateException("Cannot load shared i18n catalogue: " + locale, exception);
    }
  }

  private boolean isEnglish(String acceptLanguage) {
    return acceptLanguage != null && acceptLanguage.toLowerCase(Locale.ROOT).startsWith("en");
  }
}
