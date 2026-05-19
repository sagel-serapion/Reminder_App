package com.project.learnapi.Controllers;
import com.project.learnapi.Service.UserService;
import com.project.learnapi.dto.*;
import com.project.learnapi.security.JwtUtil;
import com.project.learnapi.security.SecurityUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;


    @PostMapping("/signup")
    public ResponseEntity<SignupResponse> signup(@Valid @RequestBody SignupRequest request){
        return ResponseEntity.ok(userService.saveUser(request));
    }

    @PostMapping("/login")
    public Map<String,String> login(@Valid @RequestBody LoginRequest request){

        Authentication authentication = authenticationManager.authenticate(
                // passport
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()

                )
        );
        SecurityUser securityUser = (SecurityUser) authentication.getPrincipal();


        String token  = jwtUtil.generateToken(securityUser.getUsername(), securityUser.getRole());



        Map<String,String> response = new HashMap<>();

        response.put("token", token);

        return response;


    }





}
