package com.project.learnapi.dto;

import lombok.Data;

@Data
public class AllUserResponse {
    private Long empID;
    private String name;
    private String email;
    private Integer age;
    private String role;
    private String designation;
}
