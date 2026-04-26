package com.civicissues.controller;

import com.civicissues.dto.ApiResponse;
import com.civicissues.dto.StatusUpdateRequest;
import com.civicissues.entity.Issue;
import com.civicissues.repository.IssueRepository;
import com.civicissues.service.IssueBroadcastService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.*;

@RestController
public class IssueController {
    private final IssueRepository issueRepository;
    private final IssueBroadcastService issueBroadcastService;

    private final Path uploadDirectory = Paths.get("uploads");

    public IssueController(IssueRepository issueRepository, IssueBroadcastService issueBroadcastService) {
        this.issueRepository = issueRepository;
        this.issueBroadcastService = issueBroadcastService;
        createUploadDirectory();
    }

    private void createUploadDirectory() {
        try {
            Files.createDirectories(uploadDirectory);
        } catch (IOException e) {
            throw new RuntimeException("Unable to create upload directory", e);
        }
    }

    @PostMapping(value = "/issues/create", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse> createIssue(
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("latitude") Double latitude,
            @RequestParam("longitude") Double longitude,
            @RequestParam(value = "email", required = false) String email,
            @RequestParam(value = "anonymous", required = false) Boolean anonymous,
            @RequestPart(value = "images", required = false) MultipartFile[] images
    ) {
        String reporterEmail = StringUtils.hasText(email) ? email : "anonymous@reporter.local";
        if (Boolean.TRUE.equals(anonymous)) {
            reporterEmail = "anonymous@reporter.local";
        }

        Issue issue = new Issue();
        issue.setTitle(title);
        issue.setDescription(description);
        issue.setEmail(reporterEmail);
        issue.setLatitude(latitude);
        issue.setLongitude(longitude);
        issue.setStatus("Reported");
        issue.setCreatedAt(LocalDateTime.now());

        if (images != null && images.length > 0) {
            List<String> savedPaths = new ArrayList<>();
            int count = 0;
            for (MultipartFile image : images) {
                if (image.isEmpty() || count >= 5) {
                    continue;
                }
                String originalFilename = StringUtils.cleanPath(Objects.requireNonNull(image.getOriginalFilename()));
                String extension = StringUtils.getFilenameExtension(originalFilename);
                String fileName = System.currentTimeMillis() + "_" + UUID.randomUUID() + (extension != null ? "." + extension : "");
                Path filePath = Objects.requireNonNull(uploadDirectory.resolve(fileName));
                try {
                    image.transferTo(filePath);
                    savedPaths.add("/images/" + fileName);
                    count++;
                } catch (IOException e) {
                    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                            .body(new ApiResponse("Failed to save image " + originalFilename, false));
                }
            }
            issue.setImageUrls(String.join(",", savedPaths));
        }

        issueRepository.save(issue);
        issueBroadcastService.broadcastUpdate(issue);
        return ResponseEntity.ok(new ApiResponse("Issue reported successfully", true, issue));
    }

    @GetMapping("/issues/all")
    public ResponseEntity<List<Issue>> getAllIssues() {
        return ResponseEntity.ok(issueRepository.findAll());
    }

    @GetMapping("/issues/my")
    public ResponseEntity<List<Issue>> getMyIssues(HttpServletRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(issueRepository.findByEmail(auth.getName()));
    }

    @PutMapping("/issues/update-status")
    public ResponseEntity<ApiResponse> updateStatus(@RequestBody @NonNull StatusUpdateRequest request) {
        Long issueId = Objects.requireNonNull(request.getIssueId(), "issueId must not be null");
        Optional<Issue> optionalIssue = issueRepository.findById(issueId);
        if (optionalIssue.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ApiResponse("Issue not found", false));
        }
        Issue issue = optionalIssue.get();
        issue.setStatus(request.getStatus());
        issueRepository.save(issue);
        issueBroadcastService.broadcastUpdate(issue);
        return ResponseEntity.ok(new ApiResponse("Status updated", true, issue));
    }

    @GetMapping("/issues/stream")
    public SseEmitter streamIssues() {
        return issueBroadcastService.createEmitter();
    }
}
