package com.hoasen.library.repository.jpa;

import com.hoasen.library.model.Member;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MemberJpaRepository extends JpaRepository<Member, String> {
}
