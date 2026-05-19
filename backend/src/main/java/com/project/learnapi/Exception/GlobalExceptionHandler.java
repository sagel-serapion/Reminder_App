package com.project.learnapi.Exception;


import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(DuplicateResourceException.class)
    public ResponseEntity<Map<String,Object>> handleConflict(DuplicateResourceException exp){
        return buildResponse(HttpStatus.CONFLICT,exp.getMessage());
    }

    @ExceptionHandler(ResouceNotFoundException.class)
    public ResponseEntity<Map<String,Object>> handleResource(ResouceNotFoundException exp){
        return buildResponse(HttpStatus.NOT_FOUND,exp.getMessage());
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleUnreadableMessage(HttpMessageNotReadableException ex) {
        Map<String, String> error = new HashMap<>();
        error.put("message", "Invalid request format. Jackson can't even parse the JSON (wrong date format, malformed JSON, wrong data type like sending a string for an int field)");
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidationErrors(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();

        ex.getBindingResult().getFieldErrors().forEach(error ->
                errors.put(error.getField(), error.getDefaultMessage())
        );

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errors);
    }

    private ResponseEntity<Map<String, Object>> buildResponse(HttpStatus status, String message) {
        Map<String, Object> body = new HashMap<>();
        body.put("timestamp", LocalDateTime.now());
        body.put("status", status.value());
        body.put("message", message);
        return ResponseEntity.status(status).body(body);
    }
}

/*
Client sends JSON
       │
       ▼
Jackson tries to PARSE the JSON into EventRequest
       │
   ┌───┴───┐
FAILS      SUCCESS
  │           │
  ▼           ▼
HttpMessage  @Valid runs
NotReadable  (Hibernate Validator)
Exception       │
            ┌───┴───┐
          FAILS    SUCCESS
            │         │
            ▼         ▼
    MethodArgument   your method
    NotValid         runs
    Exception
*
*/
