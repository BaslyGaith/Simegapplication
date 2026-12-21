package com.mission.simeg.Services;

import com.azure.identity.ClientSecretCredentialBuilder;
import com.microsoft.graph.authentication.TokenCredentialAuthProvider;
import com.microsoft.graph.models.MailFolder;
import com.microsoft.graph.models.Message;
import com.microsoft.graph.requests.GraphServiceClient;
import lombok.extern.slf4j.Slf4j;
import okhttp3.Request;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * OutlookGraphService — Connects to Microsoft Graph API to read emails
 * from a specific user's Outlook folder (e.g., "Automations").
 *
 * Requires an Azure App Registration with Mail.Read application permission
 * granted by your tenant admin.
 *
 * Configuration in application.properties:
 *   autosoc.azure.tenant-id
 *   autosoc.azure.client-id
 *   autosoc.azure.client-secret
 *   autosoc.azure.user-email
 *   autosoc.outlook.folder-name
 */
@Service
@Slf4j
public class OutlookGraphService {

    @Value("${autosoc.azure.tenant-id}")
    private String tenantId;

    @Value("${autosoc.azure.client-id}")
    private String clientId;

    @Value("${autosoc.azure.client-secret}")
    private String clientSecret;

    @Value("${autosoc.azure.user-email}")
    private String userEmail;

    @Value("${autosoc.outlook.folder-name:Automations}")
    private String folderName;

    /** Graph API scopes needed for app-only mail access */
    private static final List<String> SCOPES = Arrays.asList("https://graph.microsoft.com/.default");

    /** Lazily initialized Graph client */
    private GraphServiceClient<Request> graphClient;

    /**
     * Initialize Graph client using Azure Identity ClientSecretCredential
     * with the Graph SDK v5 TokenCredentialAuthProvider.
     */
    @SuppressWarnings("unchecked")
    private GraphServiceClient<Request> getGraphClient() {
        if (graphClient == null) {
            var credential = new ClientSecretCredentialBuilder()
                    .tenantId(tenantId)
                    .clientId(clientId)
                    .clientSecret(clientSecret)
                    .build();

            var authProvider = new TokenCredentialAuthProvider(SCOPES, credential);

            graphClient = GraphServiceClient
                    .builder()
                    .authenticationProvider(authProvider)
                    .buildClient();

            log.info("[AutoSOCUser] Microsoft Graph client initialized for user: {}", userEmail);
        }
        return graphClient;
    }

    /**
     * Fetch emails from the configured Outlook folder for the monitored user.
     * Deduplication is handled upstream by AutoSOCUserService (checks outlookMessageId).
     *
     * @param maxResults Maximum number of emails to retrieve per poll cycle
     * @return List of Graph API Message objects
     */
    public List<Message> fetchEmailsFromAutomationsFolder(int maxResults) {
        List<Message> emails = new ArrayList<>();
        try {
            var client = getGraphClient();

            // Find the "Automations" folder by display name
            String folderId = findFolderIdByName(client, folderName);
            if (folderId == null) {
                log.warn("[AutoSOCUser] Folder '{}' not found for user {}. " +
                         "Check folder name and app permissions.", folderName, userEmail);
                return emails;
            }

            // Fetch messages ordered by receivedDateTime descending
            var messagePage = client
                    .users(userEmail)
                    .mailFolders(folderId)
                    .messages()
                    .buildRequest()
                    .top(maxResults)
                    .select("id,subject,from,receivedDateTime,bodyPreview,body")
                    .orderBy("receivedDateTime DESC")
                    .get();

            if (messagePage != null && messagePage.getCurrentPage() != null) {
                emails.addAll(messagePage.getCurrentPage());
                log.info("[AutoSOCUser] Fetched {} emails from folder '{}'",
                         emails.size(), folderName);
            }
        } catch (Exception e) {
            log.error("[AutoSOCUser] Error fetching emails from Outlook: {}", e.getMessage(), e);
        }
        return emails;
    }

    /**
     * Resolve the mail folder ID by its display name.
     * Searches in the user's top-level mail folders.
     */
    private String findFolderIdByName(GraphServiceClient<Request> client, String targetFolderName) {
        try {
            var folderPage = client
                    .users(userEmail)
                    .mailFolders()
                    .buildRequest()
                    .get();

            if (folderPage != null && folderPage.getCurrentPage() != null) {
                for (MailFolder folder : folderPage.getCurrentPage()) {
                    if (targetFolderName.equalsIgnoreCase(folder.displayName)) {
                        log.info("[AutoSOCUser] Found folder '{}' with ID: {}",
                                 targetFolderName, folder.id);
                        return folder.id;
                    }
                }
            }
        } catch (Exception e) {
            log.error("[AutoSOCUser] Error listing mail folders: {}", e.getMessage());
        }
        return null;
    }

    /**
     * Convert OffsetDateTime from Graph API to LocalDateTime in system timezone.
     */
    public static LocalDateTime toLocalDateTime(OffsetDateTime offsetDateTime) {
        if (offsetDateTime == null) return null;
        return offsetDateTime.atZoneSameInstant(ZoneId.systemDefault()).toLocalDateTime();
    }
}
