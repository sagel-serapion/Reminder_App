package com.project.learnapi.dto;

import lombok.Data;

import java.util.List;
@Data
public class SignupResponse {

    private Long empID;
    private String name;
    private String email;

    private Long age;
    private String designation;
    private String role;

}
