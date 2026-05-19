package com.project.learnapi.dto;
import lombok.Data;
import java.util.List;


@Data
public class UserResponse {
    private Long empID;
    private String name;
    private String email;
    private Long age;
    private String role;
    private String designation;
    private List<EventResponse> events;
}