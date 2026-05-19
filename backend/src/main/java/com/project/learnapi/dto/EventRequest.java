package com.project.learnapi.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.*;
import lombok.Data;


import java.time.LocalDate;
@Data
public class EventRequest {

    @NotBlank(message = "Event name is required")
    private String eventName;
    @JsonFormat(pattern = "yyyy-MM-dd")
    @NotNull(message = "Event date is mandatory")
    private LocalDate eventDate;
}
