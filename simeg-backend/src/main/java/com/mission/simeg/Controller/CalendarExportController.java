package com.mission.simeg.Controller;

import com.mission.simeg.Entites.*;
import com.mission.simeg.Entites.Enum.TypeUser;
import com.mission.simeg.Services.Projet.EquipeService;
import com.mission.simeg.Services.Projet.TacheService;
import com.mission.simeg.Services.LeaveRequestService;
import com.mission.simeg.Services.UtilisateurService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/calendar-export")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CalendarExportController {

    private final TacheService tacheService;
    private final LeaveRequestService leaveRequestService;
    private final UtilisateurService utilisateurService;
    private final EquipeService equipeService;

    /**
     * Export calendar data for a specific user
     */
    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyAuthority('ADMINISTRATEUR', 'RH', 'FINANCIAL')")
    public ResponseEntity<byte[]> exportUserCalendar(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "csv") String format,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        System.out.println("Export for user: " + userId + ", format: " + format);

        Utilisateur user = utilisateurService.getUtilisateurById(userId);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        List<CalendarEntry> entries = getCalendarEntriesForUser(userId, startDate, endDate);
        String userName = user.getPrenom() + "_" + user.getNom();

        return generateExportResponse(entries, format, "calendar_" + userName);
    }

    /**
     * Export calendar data for an entire team
     */
    @GetMapping("/team/{teamId}")
    @PreAuthorize("hasAnyAuthority('ADMINISTRATEUR', 'RH', 'FINANCIAL')")
    public ResponseEntity<byte[]> exportTeamCalendar(
            @PathVariable Long teamId,
            @RequestParam(defaultValue = "csv") String format,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        Equipe team = equipeService.getEquipe(teamId);
        if (team == null) {
            return ResponseEntity.notFound().build();
        }

        List<Utilisateur> members = equipeService.getMembres(teamId);
        List<CalendarEntry> allEntries = new ArrayList<>();

        for (Utilisateur member : members) {
            List<CalendarEntry> userEntries = getCalendarEntriesForUser(member.getId(), startDate, endDate);
            // Add user info to each entry
            for (CalendarEntry entry : userEntries) {
                entry.setEmployeeName(member.getPrenom() + " " + member.getNom());
            }
            allEntries.addAll(userEntries);
        }

        // Sort by date
        allEntries.sort(Comparator.comparing(CalendarEntry::getStartDate));

        return generateExportResponse(allEntries, format, "calendar_team_" + team.getNom());
    }

    /**
     * Export calendar data for all users
     */
    @GetMapping("/all")
    @PreAuthorize("hasAnyAuthority('ADMINISTRATEUR', 'RH', 'FINANCIAL')")
    public ResponseEntity<byte[]> exportAllCalendars(
            @RequestParam(defaultValue = "csv") String format,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        List<Utilisateur> allUsers = utilisateurService.getAllUtilisateurs();
        List<CalendarEntry> allEntries = new ArrayList<>();

        for (Utilisateur user : allUsers) {
            List<CalendarEntry> userEntries = getCalendarEntriesForUser(user.getId(), startDate, endDate);
            for (CalendarEntry entry : userEntries) {
                entry.setEmployeeName(user.getPrenom() + " " + user.getNom());
                entry.setDepartment(user.getDepartement() != null ? user.getDepartement() : "N/A");
            }
            allEntries.addAll(userEntries);
        }

        // Sort by date
        allEntries.sort(Comparator.comparing(CalendarEntry::getStartDate));

        String dateStr = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        return generateExportResponse(allEntries, format, "calendar_all_" + dateStr);
    }

    /**
     * Get list of all teams for export selection
     */
    @GetMapping("/teams")
    @PreAuthorize("hasAnyAuthority('ADMINISTRATEUR', 'RH', 'FINANCIAL')")
    public ResponseEntity<List<TeamDTO>> getAllTeams() {
        try {
            System.out.println("Fetching all teams for export selection...");
            List<Equipe> teams = equipeService.getAllEquipe();
            List<TeamDTO> teamDTOs = new ArrayList<>();

            if (teams != null) {
                for (Equipe t : teams) {
                    if (t != null && !t.isDeleted()) {
                        try {
                            List<Utilisateur> members = equipeService.getMembres(t.getId());
                            int count = members != null ? members.size() : 0;
                            teamDTOs.add(new TeamDTO(t.getId(), t.getNom(), count));
                        } catch (Exception e) {
                            System.err.println("Error getting members for team " + t.getId() + ": " + e.getMessage());
                            teamDTOs.add(new TeamDTO(t.getId(), t.getNom(), 0));
                        }
                    }
                }
            }
            return ResponseEntity.ok(teamDTOs);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/users")
    @PreAuthorize("hasAnyAuthority('ADMINISTRATEUR', 'RH', 'FINANCIAL')")
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        try {
            System.out.println("Fetching all users for export selection...");
            List<Utilisateur> users = utilisateurService.getAllUtilisateurs();
            List<UserDTO> userDTOs = new ArrayList<>();

            if (users != null) {
                for (Utilisateur u : users) {
                    if (u != null) {
                        userDTOs.add(new UserDTO(
                                u.getId(),
                                u.getPrenom() + " " + u.getNom(),
                                u.getType() != null ? u.getType().name() : "N/A",
                                u.getDepartement() != null ? u.getDepartement() : "N/A"));
                    }
                }
            }
            return ResponseEntity.ok(userDTOs);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }

    // ============ Helper Methods ============

    private List<CalendarEntry> getCalendarEntriesForUser(Long userId, LocalDate startDate, LocalDate endDate) {
        List<CalendarEntry> entries = new ArrayList<>();
        Utilisateur user = utilisateurService.getUtilisateurById(userId);
        if (user == null)
            return entries;

        // Get tasks
        List<Tache> tasks = tacheService.getTasksByUserId(userId);
        for (Tache task : tasks) {
            if (task.getDateDebut() != null && task.getDateFin() != null) {
                LocalDate taskStart = task.getDateDebut();
                LocalDate taskEnd = task.getDateFin();

                // Filter by date range if provided
                if (startDate != null && taskEnd.isBefore(startDate))
                    continue;
                if (endDate != null && taskStart.isAfter(endDate))
                    continue;

                // Expand task day by day for financial precision
                LocalDate current = taskStart;
                if (startDate != null && current.isBefore(startDate))
                    current = startDate;

                LocalDate last = taskEnd;
                if (endDate != null && last.isAfter(endDate))
                    last = endDate;

                while (!current.isAfter(last)) {
                    CalendarEntry entry = new CalendarEntry();
                    entry.setEmployeeName(user.getPrenom() + " " + user.getNom());
                    entry.setDepartment(user.getDepartement() != null ? user.getDepartement() : "N/A");
                    entry.setType("TASK");
                    entry.setTitle(task.getNom());
                    entry.setStartDate(current); // Individual day
                    entry.setEndDate(current);
                    entry.setStatus(task.getStatus() != null ? task.getStatus().name() : "N/A");
                    entry.setPriority(task.getPriority() != null ? task.getPriority() : "N/A");
                    entry.setProject(task.getProjet() != null ? task.getProjet().getProjectName() : "N/A");

                    if (task.getProjet() != null && task.getProjet().getTeam() != null) {
                        entry.setTeamName(task.getProjet().getTeam().getNom());
                    }

                    if (task.getCreatedBy() != null) {
                        entry.setAssignedBy(task.getCreatedBy().getPrenom() + " " + task.getCreatedBy().getNom());
                    }

                    if (task.getCreatedAt() != null) {
                        entry.setCreatedAt(task.getCreatedAt().toLocalDate());
                    }

                    entry.setDailyRate(task.getDailyRate());
                    entry.setCost(task.getDailyRate()); // Daily Cost = Daily Rate
                    entry.setTotalCost(task.getCost()); // Explicit total cost
                    String billingInfo = (task.getPricingModel() != null ? task.getPricingModel().name() : "N/A")
                            + (Boolean.TRUE.equals(task.getBillable()) ? " (Billable)" : " (Non-Billable)");
                    entry.setBillingType(billingInfo);

                    entries.add(entry);
                    current = current.plusDays(1);
                }
            }
        }

        // Get approved leaves
        List<LeaveRequest> leaves = leaveRequestService.getRequestsByRequester(userId);
        for (LeaveRequest leave : leaves) {
            if (com.mission.simeg.Entites.Enum.LeaveRequestStatus.APPROVED.equals(leave.getStatus())
                    && leave.getStartDate() != null && leave.getEndDate() != null) {
                LocalDate leaveStart = leave.getStartDate();
                LocalDate leaveEnd = leave.getEndDate();

                if (startDate != null && leaveEnd.isBefore(startDate))
                    continue;
                if (endDate != null && leaveStart.isAfter(endDate))
                    continue;

                LocalDate current = leaveStart;
                if (startDate != null && current.isBefore(startDate))
                    current = startDate;
                LocalDate last = leaveEnd;
                if (endDate != null && last.isAfter(endDate))
                    last = endDate;

                while (!current.isAfter(last)) {
                    CalendarEntry entry = new CalendarEntry();
                    entry.setEmployeeName(user.getPrenom() + " " + user.getNom());
                    entry.setDepartment(user.getDepartement() != null ? user.getDepartement() : "N/A");
                    entry.setType("LEAVE");
                    entry.setTitle(leave.getLeaveType() != null ? leave.getLeaveType().name() : "Leave");
                    entry.setStartDate(current);
                    entry.setEndDate(current);
                    entry.setStatus("APPROVED");
                    entry.setDescription(leave.getReason());
                    entries.add(entry);
                    current = current.plusDays(1);
                }
            }
        }

        return entries;
    }

    private ResponseEntity<byte[]> generateExportResponse(List<CalendarEntry> entries, String format, String filename) {
        byte[] content;
        String contentType;
        String extension;

        if ("excel".equalsIgnoreCase(format) || "xlsx".equalsIgnoreCase(format)) {
            content = generateExcelContent(entries);
            // Use .xls for the HTML trick which Excel opens reliably
            contentType = "application/vnd.ms-excel";
            extension = ".xls";
        } else {
            content = generateCsvContent(entries);
            contentType = "text/csv";
            extension = ".csv";
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(contentType));
        headers.setContentDispositionFormData("attachment", filename + extension);
        headers.setCacheControl("must-revalidate, post-check=0, pre-check=0");

        return ResponseEntity.ok()
                .headers(headers)
                .body(content);
    }

    private byte[] generateCsvContent(List<CalendarEntry> entries) {
        StringBuilder sb = new StringBuilder();
        // UTF-8 BOM for Excel compatibility
        sb.append('\ufeff');
        // Excel trick to force separator
        sb.append("sep=,\n");

        // Header
        sb.append(
                "User,Department,Team,Project,Task,Type,Date,Status,Priority,Assigned By,Creation Date,Daily Rate,Daily Cost,Total Cost,Billing Type,Description\n");

        // Data
        for (CalendarEntry entry : entries) {
            sb.append(escapeCsv(entry.getEmployeeName())).append(",");
            sb.append(escapeCsv(entry.getDepartment())).append(",");
            sb.append(escapeCsv(entry.getTeamName())).append(",");
            sb.append(escapeCsv(entry.getProject())).append(",");
            sb.append(escapeCsv(entry.getTitle())).append(",");
            sb.append(escapeCsv(entry.getType())).append(",");
            sb.append(entry.getStartDate()).append(",");
            sb.append(escapeCsv(entry.getStatus())).append(",");
            sb.append(escapeCsv(entry.getPriority())).append(",");
            sb.append(escapeCsv(entry.getAssignedBy())).append(",");
            sb.append(entry.getCreatedAt() != null ? entry.getCreatedAt() : "").append(",");
            sb.append(entry.getDailyRate()).append(",");
            sb.append(entry.getCost()).append(",");
            sb.append(entry.getTotalCost()).append(",");
            sb.append(escapeCsv(entry.getBillingType())).append(",");
            sb.append(escapeCsv(entry.getDescription())).append("\n");
        }

        return sb.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
    }

    private byte[] generateExcelContent(List<CalendarEntry> entries) {
        // HTML Table trick for Excel
        StringBuilder sb = new StringBuilder();
        sb.append(
                "<html xmlns:o=\"urn:schemas-microsoft-com:office:office\" xmlns:x=\"urn:schemas-microsoft-com:office:excel\" xmlns:ss=\"urn:schemas-microsoft-com:office:spreadsheet\" xmlns=\"http://www.w3.org/TR/REC-html40\">");
        sb.append(
                "<head><meta charset=\"UTF-8\"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Calendar Export</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head>");
        sb.append("<body><table border='1'>");

        // Header
        sb.append("<tr style='background-color:#007bff; color:white; font-weight:bold;'>");
        String[] headers = { "User", "Department", "Team", "Project", "Task", "Type", "Date", "Status", "Priority",
                "Assigned By", "Creation Date", "Daily Rate", "Daily Cost", "Total Cost", "Billing Type",
                "Description" };
        for (String h : headers)
            sb.append("<th>").append(h).append("</th>");
        sb.append("</tr>");

        // Data
        for (CalendarEntry entry : entries) {
            sb.append("<tr>");
            sb.append("<td>").append(nullSafe(entry.getEmployeeName())).append("</td>");
            sb.append("<td>").append(nullSafe(entry.getDepartment())).append("</td>");
            sb.append("<td>").append(nullSafe(entry.getTeamName())).append("</td>");
            sb.append("<td>").append(nullSafe(entry.getProject())).append("</td>");
            sb.append("<td>").append(nullSafe(entry.getTitle())).append("</td>");
            sb.append("<td>").append(nullSafe(entry.getType())).append("</td>");
            sb.append("<td>").append(entry.getStartDate()).append("</td>");
            sb.append("<td>").append(nullSafe(entry.getStatus())).append("</td>");
            sb.append("<td>").append(nullSafe(entry.getPriority())).append("</td>");
            sb.append("<td>").append(nullSafe(entry.getAssignedBy())).append("</td>");
            sb.append("<td>").append(entry.getCreatedAt() != null ? entry.getCreatedAt() : "").append("</td>");
            sb.append("<td>").append(entry.getDailyRate()).append("</td>");
            sb.append("<td>").append(entry.getCost()).append("</td>");
            sb.append("<td>").append(entry.getTotalCost()).append("</td>");
            sb.append("<td>").append(nullSafe(entry.getBillingType())).append("</td>");
            sb.append("<td>").append(nullSafe(entry.getDescription())).append("</td>");
            sb.append("</tr>");
        }

        sb.append("</table></body></html>");

        return sb.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
    }

    private String escapeCsv(String value) {
        if (value == null)
            return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

    private String nullSafe(String value) {
        return value != null ? value : "";
    }

    // ============ Inner Classes / DTOs ============

    public static class CalendarEntry {
        private String employeeName = "";
        private String department = "";
        private String type;
        private String title;
        private LocalDate startDate;
        private LocalDate endDate;
        private String status;
        private String priority = "";
        private String teamName = "";
        private String project = "";
        private String assignedBy = "";
        private LocalDate createdAt;
        private Double dailyRate = 0.0;
        private Double cost = 0.0; // Daily cost
        private Double totalCost = 0.0; // Task total cost
        private String billingType = "";
        private String description = "";

        // Getters and Setters
        public String getEmployeeName() {
            return employeeName;
        }

        public void setEmployeeName(String employeeName) {
            this.employeeName = employeeName;
        }

        public String getDepartment() {
            return department;
        }

        public void setDepartment(String department) {
            this.department = department;
        }

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public String getTitle() {
            return title;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        public LocalDate getStartDate() {
            return startDate;
        }

        public void setStartDate(LocalDate startDate) {
            this.startDate = startDate;
        }

        public LocalDate getEndDate() {
            return endDate;
        }

        public void setEndDate(LocalDate endDate) {
            this.endDate = endDate;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public String getPriority() {
            return priority;
        }

        public void setPriority(String priority) {
            this.priority = priority;
        }

        public String getProject() {
            return project;
        }

        public void setProject(String project) {
            this.project = project;
        }

        public String getTeamName() {
            return teamName;
        }

        public void setTeamName(String teamName) {
            this.teamName = teamName;
        }

        public String getAssignedBy() {
            return assignedBy;
        }

        public void setAssignedBy(String assignedBy) {
            this.assignedBy = assignedBy;
        }

        public LocalDate getCreatedAt() {
            return createdAt;
        }

        public void setCreatedAt(LocalDate createdAt) {
            this.createdAt = createdAt;
        }

        public Double getDailyRate() {
            return dailyRate;
        }

        public void setDailyRate(Double dailyRate) {
            this.dailyRate = dailyRate;
        }

        public Double getCost() {
            return cost;
        }

        public void setCost(Double cost) {
            this.cost = cost;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public Double getTotalCost() {
            return totalCost;
        }

        public void setTotalCost(Double totalCost) {
            this.totalCost = totalCost;
        }

        public String getBillingType() {
            return billingType;
        }

        public void setBillingType(String billingType) {
            this.billingType = billingType;
        }
    }

    public static class TeamDTO {
        private Long id;
        private String name;
        private int memberCount;

        public TeamDTO(Long id, String name, int memberCount) {
            this.id = id;
            this.name = name;
            this.memberCount = memberCount;
        }

        public Long getId() {
            return id;
        }

        public String getName() {
            return name;
        }

        public int getMemberCount() {
            return memberCount;
        }
    }

    public static class UserDTO {
        private Long id;
        private String name;
        private String role;
        private String department;

        public UserDTO(Long id, String name, String role, String department) {
            this.id = id;
            this.name = name;
            this.role = role;
            this.department = department;
        }

        public Long getId() {
            return id;
        }

        public String getName() {
            return name;
        }

        public String getRole() {
            return role;
        }

        public String getDepartment() {
            return department;
        }
    }
}
