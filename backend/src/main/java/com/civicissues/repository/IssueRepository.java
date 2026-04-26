package com.civicissues.repository;

import com.civicissues.entity.Issue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IssueRepository extends JpaRepository<Issue, Long> {
    List<Issue> findByEmail(String email);
    List<Issue> findByStatus(String status);
}
