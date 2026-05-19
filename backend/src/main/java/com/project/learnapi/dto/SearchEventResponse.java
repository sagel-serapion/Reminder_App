package com.project.learnapi.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDate;

@Data
@AllArgsConstructor
public class SearchEventResponse {


    private Long eventId;
    private String eventName;
    private LocalDate eventDate;



}
