package com.project.learnapi.Service;

import com.project.learnapi.repository.UserRepository;
import com.project.learnapi.templates.EmailTemplates;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.scheduling.support.CronTrigger;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.UnsupportedEncodingException;
import java.util.List;
import java.util.TimeZone;
import java.util.concurrent.ScheduledFuture;


@Service
@RequiredArgsConstructor
public class NotificationService {

    private final TaskScheduler taskScheduler;

    private final ReminderExecutorService reminderExecutorService;

    private final UserRepository userRepository;

    private final EmailTemplates emailTemplates;

    private final JavaMailSender mailSender;

    private ScheduledFuture<?> scheduledTask;

    @Value("${app.admin.email}")
    private String adminEmail;


    public void changeSchedule(String cronExpression) {
        if (scheduledTask != null) {
            scheduledTask.cancel(false);
        }

        // Use the proxied ReminderExecutorService bean so @Transactional works
        scheduledTask = taskScheduler.schedule(
                reminderExecutorService::checkAndSendReminders,
                new CronTrigger(cronExpression, TimeZone.getTimeZone("Asia/Kolkata"))
        );
        System.out.println("New Schedule Set:" + cronExpression);
    }


    // Service
    @Transactional
    public String Announcement(String subject, String body, List<String> emails, boolean sendToAll) {

        List<com.project.learnapi.model.User> users;

        if (sendToAll) {
            users = userRepository.findAll();
        } else {
            if (emails == null || emails.isEmpty()) {
                return "No users selected. Email not sent.";
            }
            users = userRepository.findAllByEmailIn(emails);
        }

        if (users.isEmpty()) {
            return "No users found in the database. Email not sent.";
        }

        String htmlEmail = emailTemplates.buildCustomTemplate(subject, body);

        int successCount = 0;
        int failCount    = 0;

        for (com.project.learnapi.model.User user : users) {
            boolean ok = sendAnnouncementEmail(user.getEmail(), subject, htmlEmail);
            if (ok) successCount++; else failCount++;
        }

        return "Announcement email sent. " +
                "Success: " + successCount + ", Failed: " + failCount +
                " (total: " + users.size() + ")";
    }

    private boolean sendAnnouncementEmail(String email, String subject, String htmlBody) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(adminEmail, "No Reply - Reminder App");
            helper.setReplyTo("noreply@remainderapi.com");
            helper.setTo(email);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            mailSender.send(message);
            System.out.println("SUCCESS: Announcement email sent to " + email);
            return true;
        } catch (MessagingException | UnsupportedEncodingException e) {
            System.out.println("ERROR: Could not send email to " + email + " -> " + e.getMessage());
            return false;
        }
    }
}