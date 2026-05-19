package com.project.learnapi.mapper;

import com.project.learnapi.dto.EventRequest;
import com.project.learnapi.dto.EventResponse;
import com.project.learnapi.model.Event;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface EventMapper {


    Event toEntity(EventRequest request);


    EventResponse toResponse(Event event);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void updateEntityFromRequest(EventRequest request, @MappingTarget Event existing);
}