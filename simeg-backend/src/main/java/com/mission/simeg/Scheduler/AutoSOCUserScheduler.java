package com.mission.simeg.Scheduler;

import com.mission.simeg.Services.AutoSOCUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * AutoSOCUserScheduler — Periodic scheduler for the AutoSOCUser agent.
 *
 * Polls the Outlook "Automations" folder every N milliseconds (default: 60s).
 * Configurable via: autosoc.polling.interval-ms=60000
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class AutoSOCUserScheduler {

    private final AutoSOCUserService autoSOCUserService;

    @Value("${autosoc.polling.enabled:true}")
    private boolean pollingEnabled;

    /**
     * Scheduled poll — runs every 60 seconds by default.
     * Rate can be changed in application.properties:
     *   autosoc.polling.interval-ms=60000
     *
     * NOTE: fixedDelayString reads from properties, falling back to 60s.
     */
    @Scheduled(fixedDelayString = "${autosoc.polling.interval-ms:60000}")
    public void scheduledPoll() {
        if (!pollingEnabled) {
            log.debug("[AutoSOCUser] Polling is disabled. Skipping.");
            return;
        }
        log.info("[AutoSOCUser] ⏱️ Scheduled poll triggered.");
        try {
            int count = autoSOCUserService.pollAndProcess();
            if (count > 0) {
                log.info("[AutoSOCUser] 📧 {} new email(s) extracted and classified.", count);
            }
        } catch (Exception e) {
            log.error("[AutoSOCUser] Scheduler error: {}", e.getMessage(), e);
        }
    }
}
