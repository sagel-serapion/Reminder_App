package com.project.learnapi.Controllers;


import com.project.learnapi.Service.NotificationService;
import com.project.learnapi.Service.ReminderExecutorService;
import com.project.learnapi.Service.UserService;
import com.project.learnapi.dto.*;
import com.project.learnapi.security.SecurityUser;
import com.project.learnapi.records.EmployeeKey;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;


@RestController
@RequestMapping("api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserService userService;

    private final NotificationService notificationService;

    private final ReminderExecutorService reminderExecutorService;



    @GetMapping("")
    public ResponseEntity<UserResponse> GetUser(
            @AuthenticationPrincipal SecurityUser currentUser
    ){
        return ResponseEntity.ok(userService.getUser(currentUser.getId()));
    }

    @GetMapping("/{empID}")
    public ResponseEntity<UserResponse> GetOtherUser(
            @PathVariable Long empID
    ){
        return ResponseEntity.ok(userService.getOtherUser(empID));
    }

    @DeleteMapping("/delete")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<String> deleteUser(
            @RequestParam Long empID,
            Authentication authentication) {
        return userService.deleteUser(empID, authentication);
    }

    @PutMapping("")
    public ResponseEntity<UserResponse> UpdateUser(
            @AuthenticationPrincipal SecurityUser currentUser,
            @Valid @RequestBody UpdateUserRequest request){
        return ResponseEntity.ok(userService.updateUser(currentUser.getId(),request));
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




    @GetMapping("/users")
    public ResponseEntity<Page<AllUserResponse>> GetAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size
    ){
        return ResponseEntity.ok(userService.getAllUsers(page,size));
    }

    @GetMapping("/user/count")
    public ResponseEntity<Map<String,Long>> GetCount(){
        return ResponseEntity.ok(Map.of("Total Users",userService.getCount()));
    }

    @GetMapping("/user/search/name")
    public ResponseEntity<List<UserResponse>> searchByName(@RequestParam String query){

        return ResponseEntity.ok(userService.searchByName(query));
    }

    @GetMapping("/user/search/email")
    public ResponseEntity<List<UserResponse>> searchByEmail(@RequestParam String email) {
        return ResponseEntity.ok(userService.searchByEmail(email));
    }


    @GetMapping("user/search/age")
    public ResponseEntity<List<UserResponse>> SearchByAge(@RequestParam("start") Integer start, @RequestParam("end") Integer end ){
        return ResponseEntity.ok(userService.searchByAge(start,end));
    }

    @GetMapping("/events/search/event")
    public ResponseEntity <Map<String, List<SearchEventResponse>>> searchByEvent(
            @RequestParam String event){
        return ResponseEntity.ok(userService.searchByEvent(event));
    }

    @GetMapping("/events/search/date")
    public ResponseEntity <Map<EmployeeKey,List<SearchEventResponse>>> searchByDate(
            @RequestParam LocalDate date){
        return ResponseEntity.ok((userService.searchByEventDate(date)));
    }

    @GetMapping("/events/search/dateRange")
    public ResponseEntity <Map<String,List<SearchEventResponse>>> findDatesByRange(
            @RequestParam("start") String startDate, @RequestParam("end") String endDate){
        return ResponseEntity.ok(userService.getDatesByRange(startDate,endDate));
    }



    @PostMapping("/schedule")
    public ResponseEntity<String> TriggerScheduler(@RequestParam("cron") String cron){

        notificationService.changeSchedule(cron);

        return ResponseEntity.ok("cron changed to "+ cron);
    }

    @PostMapping("/schedule/now")
    public  ResponseEntity<String> triggerNow() {

        reminderExecutorService.checkAndSendReminders();

        return ResponseEntity.ok("Emails are sent");
    }

    @PostMapping("/schedule/announce")
    public ResponseEntity<String> Announce(@RequestBody AnnouncementRequest request){
        if (request.getSubject() == null || request.getSubject().isBlank()) {
            return ResponseEntity.badRequest().body("'subject' must not be empty.");
        }
        if (request.getBody() == null || request.getBody().isBlank()) {
            return ResponseEntity.badRequest().body("'body' must not be empty.");
        }

        String result = notificationService.Announcement(
                request.getSubject(),
                request.getBody(),
                request.getEmails(),
                request.isSendToAll()
        );

        return ResponseEntity.ok(result);
    }

    @PostMapping("/promote")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<String> promote(
            @RequestParam Long empID,
            Authentication authentication) {
        return userService.manageRoles(empID, "promote", authentication);
    }

    @PostMapping("/demote")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<String> demote(
            @RequestParam Long empID,
            Authentication authentication) {
        return userService.manageRoles(empID, "demote", authentication);
    }

    @GetMapping("/event/upcoming")
    public Map<EmployeeKey, List<SearchEventResponse>> getUpcoming() {
        return userService.getUpcomingEvents();
    }




}
