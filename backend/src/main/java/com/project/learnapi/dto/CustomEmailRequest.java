package com.project.learnapi.dto;


import lombok.Data;

@Data
public class CustomEmailRequest {
    String subject;
    String body;
}
