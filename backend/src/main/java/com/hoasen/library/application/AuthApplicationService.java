package com.hoasen.library.application;

import com.hoasen.library.application.port.MemberStore;
import com.hoasen.library.model.Member;
import com.hoasen.library.model.MemberType;
import jakarta.transaction.Transactional;
import java.util.Locale;
import java.util.Optional;
import org.springframework.stereotype.Service;

/** Authentication and account-creation use cases, kept outside the HTTP adapter. */
@Service
public class AuthApplicationService {

  private final MemberStore members;

  public AuthApplicationService(MemberStore members) {
    this.members = members;
  }

  public Optional<Member> authenticate(AuthCredentials request) {
    String identifier = request.identifier().trim();
    Member member = members.findByIdentifierIgnoreCase(identifier);
    return member != null && member.getPassword().equals(request.password())
        ? Optional.of(member)
        : Optional.empty();
  }

  @Transactional
  public RegistrationOutcome register(RegistrationData request) {
    String username = request.username().trim().toLowerCase(Locale.ROOT);
    String email = request.email().trim().toLowerCase(Locale.ROOT);
    if (members.usernameExistsIgnoreCase(username)) {
      return RegistrationOutcome.conflict("username", "api.auth.usernameTaken");
    }
    if (members.emailExistsIgnoreCase(email)) {
      return RegistrationOutcome.conflict("email", "api.auth.emailTaken");
    }

    Member member = new Member(nextMemberId(), request.fullName().trim(), MemberType.STUDENT);
    member.setUsername(username);
    member.setEmail(email);
    // This teaching system intentionally uses seeded simple credentials.
    // A production adapter would delegate password hashing to a credential provider.
    member.setPassword(request.password());
    return RegistrationOutcome.registered(members.save(member));
  }

  private String nextMemberId() {
    return "USER" + System.currentTimeMillis();
  }
}
