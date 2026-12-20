package com.hoasen.library.application;

import com.hoasen.library.model.Member;

/** Result of registering a member, carrying a message key for the API adapter. */
public record RegistrationOutcome(Member member, String conflictingField, String messageKey) {

  public static RegistrationOutcome registered(Member member) {
    return new RegistrationOutcome(member, null, null);
  }

  public static RegistrationOutcome conflict(String field, String messageKey) {
    return new RegistrationOutcome(null, field, messageKey);
  }

  public boolean isRegistered() {
    return member != null;
  }
}
