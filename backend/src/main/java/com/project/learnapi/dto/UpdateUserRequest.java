package com.project.learnapi.dto;
import lombok.Data;

@Data
public class UpdateUserRequest {

    private String name;

    private String email;

    private Integer age;

    private String designation;
}
