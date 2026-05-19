package com.project.learnapi.Controllers;

import com.project.learnapi.Service.UserService;
import com.project.learnapi.dto.*;
import com.project.learnapi.security.SecurityUser;
import com.project.learnapi.records.EmployeeKey;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;


@RestController
@RequestMapping("api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @DeleteMapping("")
    public ResponseEntity<Void> DeleteUser(
            @AuthenticationPrincipal SecurityUser currentUser){
        userService.deleteSelfUser(currentUser.getId());
        return ResponseEntity.noContent().build() ;
    }


    @GetMapping("")
    public ResponseEntity<UserResponse> GetUser(
            @AuthenticationPrincipal SecurityUser currentUser
    ){
        return ResponseEntity.ok(userService.getUser(currentUser.getId()));
    }



    @PostMapping("/event")
    public ResponseEntity<EventResponse> AddEvent(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody EventRequest request){
        return ResponseEntity.status(HttpStatus.CREATED).body( userService.addEvent(currentUser.getId(),request));
    }

    @PutMapping("/event/{publicId}")
    public EventResponse UpdateEvent(
            @PathVariable String publicId,
            @AuthenticationPrincipal SecurityUser currentUser ,
                                     @Valid @RequestBody EventResponse event){
        return userService.updateEvent(publicId,currentUser.getId(), event);
    }

    @DeleteMapping("/event/{publicId}")
    public ResponseEntity<Void> DeleteEvent(
            @PathVariable String publicId,
            @AuthenticationPrincipal SecurityUser currentUser
    ) {
        userService.deleteEvent(publicId,currentUser.getId());
        return ResponseEntity.noContent().build();

    }

    @GetMapping("/events")
    public ResponseEntity<List<EventResponse>> GetSelfEvents(
            @AuthenticationPrincipal SecurityUser currentUser){


        return  ResponseEntity.ok(userService.getSelfEvent(currentUser.getEmpID()));
    }
    @GetMapping("/events/search/date")
    public ResponseEntity <Map<EmployeeKey,List<SearchEventResponse>>> searchByDate(
            @RequestParam LocalDate date){
        return ResponseEntity.ok((userService.searchByEventDate(date)));
    }

    @GetMapping("/event/upcoming")
    public Map<EmployeeKey, List<SearchEventResponse>> getUpcoming() {
        return userService.getUpcomingEvents();
    }








}
