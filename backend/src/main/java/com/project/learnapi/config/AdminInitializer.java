package com.project.learnapi.config;

import com.project.learnapi.model.User;
import com.project.learnapi.repository.UserRepository;
import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AdminInitializer implements CommandLineRunner {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.name}")
    private String adminName;

    @Value("${app.admin.age}")
    private Integer adminAge;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Override
    public void run(String... args) throws Exception {

        userRepository.findByEmail(adminEmail).ifPresentOrElse(
                existingUser -> {
                    if ( ! "ADMIN".equals(existingUser.getRole())){
                        existingUser.setRole("ADMIN");
                        userRepository.save(existingUser);
                        System.out.println("Existing Email"+adminEmail+"promoted to ADMIN");
                    }
                },
                ()->{
                    User admin = new User();
                    admin.setName(adminName);
                    admin.setEmpID(100L);
                    admin.setAge(adminAge);
                    admin.setEmail(adminEmail);
                    admin.setPassword(passwordEncoder.encode(adminPassword));
                    admin.setDesignation("SDE");
                    admin.setRole("ADMIN");
                    userRepository.save(admin);
                    System.out.println("LOG: Master ADMIN account created: " + adminEmail);

                }
        );

    }
}
