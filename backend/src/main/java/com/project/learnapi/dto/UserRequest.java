package com.project.learnapi.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class UserRequest {

    @NotNull(message = "Employee ID is mandatory")
    private Long empID;

    @NotBlank(message = "Name is mandatory")
    private String name;

    @NotNull(message = "Age is mandatory")
    private Integer age;

    @Email(message = "Enter a valid email")
    @NotBlank(message = "Email is mandatory")
    private String email;

    @NotBlank(message = "Designation is mandatory")
    private String designation;


}
