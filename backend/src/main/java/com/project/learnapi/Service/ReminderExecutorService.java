package com.project.learnapi.Service;

import com.project.learnapi.model.Event;
import com.project.learnapi.model.User;
import com.project.learnapi.repository.EventRepository;
import com.project.learnapi.repository.UserRepository;
import com.project.learnapi.templates.EmailTemplates;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Period;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class ReminderExecutorService {

    private final EventRepository eventRepository;

    private final UserRepository userRepository;

    private final EmailTemplates emailTemplates;

    private final JavaMailSender mailSender;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Transactional
    public void checkAndSendReminders() {

        LocalDate today = LocalDate.now();

        int month = today.getMonthValue();
        int day   = today.getDayOfMonth();

        System.out.println("Executing Event Scan for " + month + "-" + day);

        List<Event> todayEvents = eventRepository.findByMonthAndDay(month, day);

        if (todayEvents.isEmpty()) {
            System.out.println("No Events Today");
            return;
        }

        List<User> allUsers = userRepository.findAllUsers();

        for (Event event : todayEvents) {
            User eventOwner = event.getUsers();

            if (eventOwner != null) {

                List<InternetAddress> ccAddresses = allUsers.stream()
                        .filter(u -> !u.getId().equals(eventOwner.getId()))
                        .map(u -> {
                            try {
                                return new InternetAddress(u.getEmail(), u.getName());
                            } catch (Exception e) {
                                return null;
                            }
                        })
                        .filter(Objects::nonNull)
                        .toList();

                LocalDate originalDate = event.getEventDate();
                int yearsPassed        = Period.between(originalDate, today).getYears();
                String eventTitle      = event.getEventName();

                String eventType = emailTemplates.detectEventType(eventTitle);
                String htmlBody  = emailTemplates.buildEventEmailTemplate(eventType, eventOwner.getName(), eventTitle, yearsPassed);
                String subject   = emailTemplates.buildEventSubject(eventType, eventOwner.getName(), yearsPassed);

                sendEmail(eventOwner.getEmail(), ccAddresses, subject, htmlBody);
            }
        }
    }

    private void sendEmail(String email, List<InternetAddress> ccAddresses, String subject, String htmlBody) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(adminEmail, "No Reply - Reminder App");
            helper.setReplyTo("noreply@remainderapi.com");
            helper.setTo(email);
            if (!ccAddresses.isEmpty()) {
                helper.setCc(ccAddresses.toArray(new InternetAddress[0]));
            }
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            mailSender.send(message);
            System.out.println("SUCCESS: Event email sent to " + email);
        } catch (Exception e) {
            System.out.println("ERROR: Could not send email to " + email + " -> " + e.getMessage());
        }
    }
}