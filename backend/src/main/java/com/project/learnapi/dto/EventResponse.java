package com.project.learnapi.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class EventResponse {
    private String publicId;
    private String eventName;
    private LocalDate eventDate;
}