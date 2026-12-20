package com.hoasen.library.application;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.hoasen.library.application.port.MemberStore;
import com.hoasen.library.model.Member;
import com.hoasen.library.model.MemberType;
import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/** Black-box contract tests for the authentication and registration use cases. */
class AuthApplicationServiceTest {

  private MemoryMemberStore members;
  private AuthApplicationService service;

  @BeforeEach
  void setUp() {
    members = new MemoryMemberStore();
    Member existing = new Member("SV001", "Existing reader", MemberType.STUDENT);
    existing.setUsername("existing.reader");
    existing.setEmail("existing@hoasen.edu.vn");
    existing.setPassword("correct-password");
    members.save(existing);
    service = new AuthApplicationService(members);
  }

  @Test
  void authenticationTrimsTheIdentifierAndRejectsUnknownOrWrongCredentials() {
    assertTrue(
        service
            .authenticate(new AuthCredentials("  EXISTING.READER ", "correct-password"))
            .isPresent());
    assertFalse(
        service.authenticate(new AuthCredentials("missing", "correct-password")).isPresent());
    assertFalse(
        service
            .authenticate(new AuthCredentials("existing@hoasen.edu.vn", "wrong-password"))
            .isPresent());
  }

  @Test
  void registrationReportsUsernameAndEmailConflictsBeforeAnyWrite() {
    RegistrationOutcome usernameConflict =
        service.register(
            new RegistrationData(
                "New Reader", "EXISTING.READER", "new@hoasen.edu.vn", "password1"));
    RegistrationOutcome emailConflict =
        service.register(
            new RegistrationData(
                "New Reader", "new.reader", "EXISTING@HOASEN.EDU.VN", "password1"));

    assertFalse(usernameConflict.isRegistered());
    assertEquals("username", usernameConflict.conflictingField());
    assertEquals("api.auth.usernameTaken", usernameConflict.messageKey());
    assertFalse(emailConflict.isRegistered());
    assertEquals("email", emailConflict.conflictingField());
    assertEquals("api.auth.emailTaken", emailConflict.messageKey());
    assertEquals(1, members.records.size());
  }

  @Test
  void registrationNormalizesIdentityFieldsAndCreatesAStudentAccount() {
    RegistrationOutcome outcome =
        service.register(
            new RegistrationData(
                "  New Reader  ", "  New.Reader  ", "  NEW@HOASEN.EDU.VN ", "password1"));

    assertTrue(outcome.isRegistered());
    assertTrue(outcome.member().getMemberId().startsWith("USER"));
    assertEquals("New Reader", outcome.member().getFullName());
    assertEquals("new.reader", outcome.member().getUsername());
    assertEquals("new@hoasen.edu.vn", outcome.member().getEmail());
    assertEquals(MemberType.STUDENT, outcome.member().getType());
    assertEquals("password1", outcome.member().getPassword());
  }

  private static final class MemoryMemberStore implements MemberStore {
    private final Map<String, Member> records = new HashMap<>();

    @Override
    public Member findById(String memberId) {
      return records.get(memberId);
    }

    @Override
    public Member findByIdentifierIgnoreCase(String identifier) {
      return records.values().stream()
          .filter(
              member ->
                  member.getMemberId().equalsIgnoreCase(identifier)
                      || member.getUsername().equalsIgnoreCase(identifier)
                      || member.getEmail().equalsIgnoreCase(identifier))
          .findFirst()
          .orElse(null);
    }

    @Override
    public boolean usernameExistsIgnoreCase(String username) {
      return records.values().stream()
          .anyMatch(member -> member.getUsername().equalsIgnoreCase(username));
    }

    @Override
    public boolean emailExistsIgnoreCase(String email) {
      return records.values().stream()
          .anyMatch(member -> member.getEmail().equalsIgnoreCase(email));
    }

    @Override
    public Member save(Member member) {
      records.put(member.getMemberId(), member);
      return member;
    }
  }
}
