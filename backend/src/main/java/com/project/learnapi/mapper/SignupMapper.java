package com.project.learnapi.mapper;


import com.project.learnapi.dto.SignupRequest;
import com.project.learnapi.dto.SignupResponse;
import com.project.learnapi.model.User;
import org.mapstruct.*;

@Mapper(componentModel = "spring" )
public interface SignupMapper {


    User toEntity(SignupRequest request);

    // source = User entity fields, target = UserResponse fields

    SignupResponse toResponse(User user);
}
