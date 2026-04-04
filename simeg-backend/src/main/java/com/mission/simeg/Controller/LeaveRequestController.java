package com.mission.simeg.Controller;

import com.mission.simeg.Entites.LeaveRequest;
import com.mission.simeg.Services.LeaveRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.web.multipart.MultipartFile;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mission.simeg.Services.FileService;
import com.mission.simeg.Entites.FileEntity;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.HttpHeaders;

@RestController
@RequestMapping("/leave-requests")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class LeaveRequestController {
    private final LeaveRequestService leaveRequestService;
    private final FileService fileService;

    // Create a new leave request
    @PostMapping("/{requesterId}")
    public ResponseEntity<LeaveRequest> createRequest(
            @PathVariable Long requesterId,
            @RequestBody LeaveRequest request) {
        try {
            LeaveRequest created = leaveRequestService.createRequest(request, requesterId);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/with-file/{requesterId}")
    public ResponseEntity<LeaveRequest> createRequestWithFile(
            @PathVariable Long requesterId,
            @RequestPart("request") String requestJson,
            @RequestPart(value = "file", required = false) MultipartFile file) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            mapper.registerModule(new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule());
            LeaveRequest request = mapper.readValue(requestJson, LeaveRequest.class);

            if (file != null && !file.isEmpty()) {
                FileEntity attachment = fileService.storeLeaveAttachment(file, requesterId);
                request.setAttachmentPath("/leave-requests/attachment/" + attachment.getId());
            }

            LeaveRequest created = leaveRequestService.createRequest(request, requesterId);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @GetMapping("/attachment/{fileId}")
    public ResponseEntity<Resource> downloadAttachment(
            @PathVariable Long fileId,
            @RequestParam(required = false, defaultValue = "false") boolean download) {
        try {
            FileEntity dbFile = fileService.getFileById(fileId);

            HttpHeaders headers = new HttpHeaders();
            if (download) {
                headers.add(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + dbFile.getFileName() + "\"");
            } else {
                headers.add(HttpHeaders.CONTENT_DISPOSITION, "inline");
            }

            return ResponseEntity.ok()
                    .headers(headers)
                    .contentType(MediaType.parseMediaType(dbFile.getFileType()))
                    .body(new ByteArrayResource(dbFile.getData()));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Get all leave requests (admin only)
    @GetMapping
    public ResponseEntity<List<LeaveRequest>> getAllRequests() {
        return ResponseEntity.ok(leaveRequestService.getAllRequests());
    }

    // Get a specific request by ID
    @GetMapping("/{id}")
    public ResponseEntity<LeaveRequest> getRequestById(@PathVariable Long id) {
        return leaveRequestService.getRequestById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Get requests by requester (my requests)
    @GetMapping("/my/{requesterId}")
    public ResponseEntity<List<LeaveRequest>> getMyRequests(@PathVariable Long requesterId) {
        return ResponseEntity.ok(leaveRequestService.getRequestsByRequester(requesterId));
    }

    // Get pending requests for approval (for managers/directors)
    @GetMapping("/pending/{approverId}")
    public ResponseEntity<List<LeaveRequest>> getPendingForApproval(@PathVariable Long approverId) {
        return ResponseEntity.ok(leaveRequestService.getPendingRequestsForApprover(approverId));
    }

    @GetMapping("/history/{approverId}")
    public ResponseEntity<List<LeaveRequest>> getHistoryForApprover(@PathVariable Long approverId) {
        return ResponseEntity.ok(leaveRequestService.getHistoryByApprover(approverId));
    }

    // Count pending requests for an approver
    @GetMapping("/pending/count/{approverId}")
    public ResponseEntity<Long> countPendingRequests(@PathVariable Long approverId) {
        return ResponseEntity.ok(leaveRequestService.countPendingForApprover(approverId));
    }

    // Approve a request
    @PatchMapping("/{requestId}/approve/{approverId}")
    public ResponseEntity<LeaveRequest> approveRequest(
            @PathVariable Long requestId,
            @PathVariable Long approverId) {
        try {
            LeaveRequest approved = leaveRequestService.approveRequest(requestId, approverId);
            return ResponseEntity.ok(approved);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Reject a request
    @PatchMapping("/{requestId}/reject/{approverId}")
    public ResponseEntity<LeaveRequest> rejectRequest(
            @PathVariable Long requestId,
            @PathVariable Long approverId,
            @RequestBody Map<String, String> body) {
        try {
            String reason = body.getOrDefault("reason", "No reason provided");
            LeaveRequest rejected = leaveRequestService.rejectRequest(requestId, approverId, reason);
            return ResponseEntity.ok(rejected);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Cancel a request (by requester)
    @PatchMapping("/{requestId}/cancel/{requesterId}")
    public ResponseEntity<LeaveRequest> cancelRequest(
            @PathVariable Long requestId,
            @PathVariable Long requesterId) {
        try {
            LeaveRequest cancelled = leaveRequestService.cancelRequest(requestId, requesterId);
            return ResponseEntity.ok(cancelled);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Get approved leaves for calendar view (date range)
    @GetMapping("/calendar")
    public ResponseEntity<List<LeaveRequest>> getCalendarLeaves(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(leaveRequestService.getApprovedLeavesForCalendar(startDate, endDate));
    }

    // Get approved leaves for a specific user
    @GetMapping("/calendar/user/{userId}")
    public ResponseEntity<List<LeaveRequest>> getUserCalendar(@PathVariable Long userId) {
        return ResponseEntity.ok(leaveRequestService.getApprovedLeavesByUser(userId));
    }

    // Get all approved leaves (for Director General)
    @GetMapping("/calendar/all")
    public ResponseEntity<List<LeaveRequest>> getAllApprovedLeaves() {
        return ResponseEntity.ok(leaveRequestService.getAllApprovedLeaves());
    }

    // Delete a request (admin only)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRequest(@PathVariable Long id) {
        try {
            leaveRequestService.deleteRequest(id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Get employees on leave TODAY for a specific team
    @GetMapping("/today/team/{teamId}")
    public ResponseEntity<List<LeaveRequest>> getTodayLeavesForTeam(@PathVariable Long teamId) {
        return ResponseEntity.ok(leaveRequestService.getEmployeesOnLeaveToday(teamId));
    }

    // Get employees on leave TODAY for all manager's teams
    @GetMapping("/today/manager/{managerId}")
    public ResponseEntity<List<LeaveRequest>> getTodayLeavesForManager(@PathVariable Long managerId) {
        return ResponseEntity.ok(leaveRequestService.getEmployeesOnLeaveTodayForManager(managerId));
    }

    // Get team leave calendar for a specific month
    @GetMapping("/team-calendar/{managerId}")
    public ResponseEntity<List<LeaveRequest>> getTeamCalendarForMonth(
            @PathVariable Long managerId,
            @RequestParam int month,
            @RequestParam int year) {
        return ResponseEntity.ok(leaveRequestService.getTeamLeavesForMonth(managerId, month, year));
    }

    // AI-Driven Risk Analysis endpoint
    @GetMapping("/{requestId}/analyze-risk")
    public ResponseEntity<com.mission.simeg.DTO.LeaveRiskAnalysisDTO> analyzeRisk(@PathVariable Long requestId) {
        try {
            return ResponseEntity.ok(leaveRequestService.analyzeRisk(requestId));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
