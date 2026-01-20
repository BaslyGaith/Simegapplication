package com.mission.simeg.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ExceptionHandler(Throwable.class)
    public ResponseEntity<Map<String, Object>> handleAllExceptions(Throwable ex) {
        log.error(">>> FATAL GLOBAL ERROR CAUGHT: ", ex);

        Map<String, Object> body = new HashMap<>();
        body.put("timestamp", java.time.LocalDateTime.now().toString());
        body.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
        body.put("error", "Internal Server Error");
        body.put("message", ex.getMessage());
        body.put("type", ex.getClass().getName());

        // Include stack trace first few lines for easier debugging in frontend
        StringBuilder stack = new StringBuilder();
        for (int i = 0; i < Math.min(ex.getStackTrace().length, 10); i++) {
            stack.append(ex.getStackTrace()[i].toString()).append("\n");
        }
        body.put("trace", stack.append("...").toString());

        return new ResponseEntity<>(body, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
