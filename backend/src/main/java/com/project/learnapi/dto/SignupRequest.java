package com.project.learnapi.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class SignupRequest {

    @NotNull(message = "Employee id is mandatory")
    @Min(value=99,message = "Enter appropriate Employee ID")
    @Max(value=1000,message = "Enter appropriate Employee ID")
    private Long empID;

    @NotBlank(message = "Name is mandatory")
    private String name;

    @NotNull(message = "Age is mandatory")
    @Min(value = 15,message = "Age should be more than 15")
    @Max(value = 75,message = "Age should be less than 75")
    private Integer age;

    @Email(message = "Enter a valid email")
    @NotBlank(message = "Email is mandatory")
    private String email;

    @NotBlank(message = "password is mandatory")
    private String password;

    @NotBlank(message = "Designation is mandatory")
    private String designation;
}
