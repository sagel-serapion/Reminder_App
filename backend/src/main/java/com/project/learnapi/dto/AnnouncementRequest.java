package com.project.learnapi.dto;

import lombok.Data;
import java.util.List;


@Data
public class AnnouncementRequest {

    private String subject;
    private String body;
    private List<String> emails;
    private boolean sendToAll;
}
