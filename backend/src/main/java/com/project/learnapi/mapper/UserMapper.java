package com.project.learnapi.mapper;

import com.project.learnapi.dto.AllUserResponse;
import com.project.learnapi.dto.UpdateUserRequest;
import com.project.learnapi.dto.UserRequest;
import com.project.learnapi.dto.UserResponse;

import com.project.learnapi.model.User;
import org.mapstruct.*;

@Mapper(componentModel = "spring", uses = {EventMapper.class})
public interface UserMapper {



    // source = UserRequest fields, target = User entity fields

    User toEntity(UserRequest request);

    User toEntity(UpdateUserRequest request);
    // source = User entity fields, target = UserResponse fields

    UserResponse toResponse(User user);




    AllUserResponse toAllUserResponse(User user);


    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void updateEntityFromRequest(UpdateUserRequest request, @MappingTarget User existing);
}
