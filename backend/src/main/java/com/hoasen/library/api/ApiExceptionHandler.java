package com.hoasen.library.api;

import com.hoasen.library.api.dto.ApiError;
import com.hoasen.library.i18n.ApiMessages;
import jakarta.servlet.http.HttpServletRequest;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {

  private final ApiMessages messages;

  public ApiExceptionHandler(ApiMessages messages) {
    this.messages = messages;
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<ApiError> validationError(
      MethodArgumentNotValidException exception, HttpServletRequest request) {
    String language = request.getHeader(HttpHeaders.ACCEPT_LANGUAGE);
    Map<String, String> fields = new LinkedHashMap<>();
    for (FieldError error : exception.getBindingResult().getFieldErrors()) {
      fields.putIfAbsent(error.getField(), messages.get(error.getDefaultMessage(), language));
    }

    return ResponseEntity.badRequest()
        .body(
            new ApiError(
                "VALIDATION_ERROR", messages.get("api.validation.summary", language), fields));
  }
}
