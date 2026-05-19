package com.project.learnapi.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import com.project.learnapi.Exception.DuplicateResourceException;
import com.project.learnapi.Exception.ResouceNotFoundException;
import com.project.learnapi.dto.*;
import com.project.learnapi.mapper.EventMapper;
import com.project.learnapi.mapper.SignupMapper;
import com.project.learnapi.mapper.UserMapper;
import com.project.learnapi.model.Event;
import com.project.learnapi.model.User;
import com.project.learnapi.repository.EventRepository;
import com.project.learnapi.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import com.project.learnapi.records.EmployeeKey;
import com.project.learnapi.Exception.ResouceNotFoundException;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final EventRepository eventRepository;
    private final UserMapper userMapper;
    private final SignupMapper signupMapper;
    private final EventMapper eventMapper;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email}")
    private String adminEmail;

    @CacheEvict(value="AllUsers", allEntries = true)
    public SignupResponse saveUser(SignupRequest request){

        User user = signupMapper.toEntity(request);
        user.setRole("USER");
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        try{
            User saved = userRepository.save(user);
            return signupMapper.toResponse(saved);
        }
        catch (DataIntegrityViolationException e){
            throw new DuplicateResourceException("User with given credentials  already exists" );
        }



    }

    @Transactional
    public EventResponse addEvent(Long id , EventRequest request){

       User user = userRepository.findById(id)
               .orElseThrow(()-> new ResouceNotFoundException("User with ID "+id+" not found"));

       Event event = eventMapper.toEntity(request);
       event.setUsers(user);

       Event saved = eventRepository.save(event);

       return eventMapper.toResponse(saved);
    }

    @Transactional
    public ResponseEntity<String> deleteUser(Long empID, Authentication authentication) {

        String callerEmail = authentication.getName();

        if (!callerEmail.equalsIgnoreCase(adminEmail)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access Denied: Only the Super Admin can delete users.");
        }

        User user = userRepository
                .findByEmpID(empID)
                .orElseThrow(() -> new ResouceNotFoundException("User with ID " + empID + " not found"));

        if (user.getEmail().equalsIgnoreCase(adminEmail)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Security Error: The Super Admin account cannot be deleted.");
        }

        userRepository.delete(user);
        return ResponseEntity.ok("User with ID " + empID + " has been deleted.");
    }

    @Transactional
    @CacheEvict(value="AllUsers", allEntries = true)
    public void  deleteSelfUser(@PathVariable Long id){
        if (userRepository.existsById(id)){
            userRepository.deleteById(id);
        }
        else {
            throw new ResouceNotFoundException("User with ID "+ id +" not found");
        }
    }



    @Transactional
    public void deleteEvent( String publicId, Long userId){
        Event event = eventRepository.findEvent(publicId, userId)
                .orElseThrow(() -> new ResouceNotFoundException("Event not found"));

        eventRepository.delete(event);

    }




    @Cacheable(value = "AllUsers", key = "#page + '-' + #size")
    public Page<AllUserResponse> getAllUsers(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("name").ascending());
        return userRepository
                .findAllUsersEvents(pageable)
                .map(userMapper::toAllUserResponse);
    }

    @Transactional(readOnly = true)
    public UserResponse getUser(Long id){
         User user =  userRepository.findByIdWithEvents(id).orElseThrow(
                () -> new ResouceNotFoundException("User not found with ID "+id)
        );
        return userMapper.toResponse(user);
    }

    @Transactional(readOnly = true)
    public UserResponse getOtherUser(Long empID){
        User user =  userRepository.findUserByEmpID(empID).orElseThrow(
                () -> new ResouceNotFoundException("User not found with ID "+empID)
        );
        return userMapper.toResponse(user);
    }

    @Transactional
    @CacheEvict(value="AllUsers", allEntries = true)
    public UserResponse updateUser(Long id,UpdateUserRequest request){

        User user = userRepository.findById(id).map(existingUser -> {

            boolean EmailTakenByOther = userRepository.existsByEmailAndIdNot(request.getEmail(),id);

            if(EmailTakenByOther){
                throw new DuplicateResourceException("User with email "+request.getEmail()+" already exists");
            }

            userMapper.updateEntityFromRequest(request,existingUser);


            return userRepository.save(existingUser);
                })
                .orElseThrow( () -> new ResouceNotFoundException("User id "+id+" not found"));
        return userMapper.toResponse(user);
    }

    @Transactional
    public EventResponse updateEvent(String publicId ,Long userId ,EventResponse eventInfo){

        Event event = eventRepository.findEvent(publicId, userId).map(existingEvent -> {

            existingEvent.setEventName(eventInfo.getEventName());
            existingEvent.setEventDate(eventInfo.getEventDate());
            return eventRepository.save(existingEvent);

                })
                .orElseThrow(()-> new ResouceNotFoundException("Event with "+ publicId+ " not found"));

        return eventMapper.toResponse(event);
    }

    @Transactional(readOnly = true)
    public List<EventResponse> getSelfEvent(Long empID ){
        return eventRepository.findEventsByEmpID(empID)
                .stream()
                .map(eventMapper::toResponse)
                .toList();
    }

    public Long getCount(){

        return userRepository.count();
    }

    @Transactional
    public List<UserResponse> searchByName(String name){
        return userRepository.findByNameContainingIgnoreCase(name)
                .stream()
                .map(userMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<UserResponse> searchByEmail(String email){

       return userRepository.findByEmailContainingIgnoreCase(email)
              .stream()
               .map(userMapper::toResponse)
               .toList();
   }

    @Transactional(readOnly = true)
    public List<UserResponse> searchByAge(Integer start , Integer end){
        return userRepository.findByAge(start,end)
                .stream()
                .map(userMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, List<SearchEventResponse>> searchByEvent(String name){

        return eventRepository.findEventByEventNameContainingIgnoreCase(name)
                .stream()
                .collect(Collectors.groupingBy(
                        e -> e.getUsers().getEmail(),
                        Collectors.mapping(
                                e-> new SearchEventResponse(
                                        e.getEventId(),
                                        e.getEventName(),
                                        e.getEventDate()
                                ),
                                Collectors.toList()

                        )
                ));

    }





    @Transactional(readOnly = true)
    public Map<String,List<SearchEventResponse>> getDatesByRange(String start , String end){
        LocalDate startDate = LocalDate.parse(start);
        LocalDate endDate = LocalDate.parse(end);
        return eventRepository.findEventsBetweenMonths(
                startDate.getMonthValue(),
                startDate.getDayOfMonth(),
                endDate.getMonthValue(),
                endDate.getDayOfMonth()
                ).stream().collect(Collectors.groupingBy(
                        e -> e.getUsers().getEmail(),
                Collectors.mapping(
                        e-> new SearchEventResponse(
                                e.getEventId(),
                                e.getEventName(),
                                e.getEventDate()
                        ), Collectors.toList()
                )
        ));
    }
    @Transactional(readOnly = true)
    public Map<EmployeeKey,List<SearchEventResponse>> searchByEventDate(LocalDate date){

        return eventRepository.findEventByEventDate(date)
                .stream()
                .collect(Collectors.groupingBy(
                        e ->  new EmployeeKey(e.getUsers().getEmpID(),e.getUsers().getName(),e.getUsers().getEmail()),
                        Collectors.mapping(
                                e -> new SearchEventResponse(
                                        e.getEventId(),
                                        e.getEventName(),
                                        e.getEventDate()
                                ),
                                Collectors.toList()
                        )
                ));
    }
    @Transactional(readOnly = true)
    public Map<EmployeeKey, List<SearchEventResponse>> getUpcomingEvents() {
        return eventRepository.findAllWithUsers()
                .stream()
                .collect(Collectors.groupingBy(
                        e -> new EmployeeKey(e.getUsers().getEmpID(), e.getUsers().getName(), e.getUsers().getEmail()),
                        Collectors.mapping(
                                e -> new SearchEventResponse(
                                        e.getEventId(),
                                        e.getEventName(),
                                        e.getEventDate()
                                ),
                                Collectors.toList()
                        )
                ));
    }
    @Transactional
    public ResponseEntity<String> manageRoles(
            Long empID,
            String action,
            Authentication authentication) {

        String callerEmail = authentication.getName();

        if (!callerEmail.equalsIgnoreCase(adminEmail)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access Denied: Only the Super Admin can change user roles.");
        }

        User user = userRepository
                .findByEmpID(empID)
                .orElseThrow(() -> new ResouceNotFoundException("User with ID " + empID + " not found"));

        if (user.getEmail().equalsIgnoreCase(adminEmail)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Security Error: The Super Admin account cannot be modified.");
        }

        if (action.equalsIgnoreCase("promote")) {
            if (user.getRole().equalsIgnoreCase("ADMIN")) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("User " + empID + " is already an ADMIN.");
            }
            user.setRole("ADMIN");
            userRepository.save(user);
            return ResponseEntity.ok("User " + empID + " promoted to ADMIN.");

        } else if (action.equalsIgnoreCase("demote")) {
            if (user.getRole().equalsIgnoreCase("USER")) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("User " + empID + " is already a USER.");
            }
            user.setRole("USER");
            userRepository.save(user);
            return ResponseEntity.ok("User " + empID + " demoted to USER.");
        }

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body("Invalid action. Use 'promote' or 'demote'.");
    }







}
