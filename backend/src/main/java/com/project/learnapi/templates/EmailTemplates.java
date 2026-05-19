package com.project.learnapi.templates;


import org.springframework.stereotype.Component;

@Component
public class EmailTemplates {


    private static final String SHARED_CSS =
            "body{margin:0;padding:0;font-family:'Segoe UI',Arial,sans-serif;background:#f0f4ff;}" +
                    ".wrapper{max-width:600px;margin:40px auto;background:#fff;border-radius:20px;" +
                    "overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.12);}" +
                    ".emoji{font-size:72px;display:block;margin-bottom:10px;}" +
                    ".hero{padding:50px 30px;text-align:center;}" +
                    ".hero h1{color:#fff;font-size:32px;margin:0;letter-spacing:1px;}" +
                    ".hero p{color:rgba(255,255,255,.88);font-size:14px;margin:8px 0 0;}" +
                    ".content{padding:40px 36px;color:#555;font-size:15px;line-height:1.75;}" +
                    ".content h2{color:#333;font-size:21px;margin-top:0;}" +
                    ".badge{display:inline-block;font-weight:700;font-size:24px;" +
                    "border-radius:50px;padding:10px 28px;margin:18px 0;}" +
                    ".footer{background:#f5f5f5;padding:18px 36px;text-align:center;font-size:11px;color:#bbb;}";

    public String wrapHtml(String extraCss, String heroHtml, String contentHtml) {
        return "<!DOCTYPE html><html><head><meta charset=\"UTF-8\"/><style>" +
                SHARED_CSS + extraCss +
                "</style></head><body><div class=\"wrapper\">" +
                "<div class=\"hero\">"    + heroHtml    + "</div>" +
                "<div class=\"content\">" + contentHtml + "</div>" +
                "<div class=\"footer\">You are receiving this as a registered user of Reminder App.</div>" +
                "</div></body></html>";
    }

    private String getBirthdayTemplate(String name, int age) {
        String css  = ".hero{background:linear-gradient(135deg,#ff6fd8 0%,#ff8c42 100%);}" +
                ".badge{background:#fff3e0;color:#e65100;}";
        String hero = "<span class=\"emoji\">&#127874;</span>" +
                "<h1>Happy Birthday!</h1>" +
                "<p>Wishing you all the joy today and always</p>";
        String body = "<h2>Dear " + name + ",</h2>" +
                "<p>Today is your special day and we couldn&apos;t let it pass without " +
                "sending you our warmest wishes! &#127867;</p>" +
                "<div class=\"badge\">&#127880; " + age + " Years Young!</div>" +
                "<p>May this birthday bring you happiness, good health, and everything " +
                "your heart desires. Here&apos;s to many more wonderful years ahead!</p>" +
                "<p>With love,<br/><strong>The Reminder App Team &#128149;</strong></p>";
        return wrapHtml(css, hero, body);
    }

    private String getAnniversaryTemplate(String name, int years) {
        String css  = ".hero{background:linear-gradient(135deg,#a18cd1 0%,#fbc2eb 100%);}" +
                ".badge{background:#f3e5f5;color:#7b1fa2;}";
        String hero = "<span class=\"emoji\">&#128141;</span>" +
                "<h1>Happy Anniversary!</h1>" +
                "<p>Celebrating a beautiful milestone together</p>";
        String body = "<h2>Dear " + name + ",</h2>" +
                "<p>Today marks a truly special milestone worth celebrating! &#127754;</p>" +
                "<div class=\"badge\">&#10024; " + ordinal(years) + " Anniversary &#10024;</div>" +
                "<p>May this day be filled with cherished memories and joyful moments. " +
                "Here&apos;s to the journey that brought you here and all the wonderful " +
                "adventures still ahead!</p>" +
                "<p>With warmest wishes,<br/><strong>The Reminder App Team &#128156;</strong></p>";
        return wrapHtml(css, hero, body);
    }

    private String getGenericTemplate(String name, String eventTitle, int yearsPassed) {
        String css  = ".hero{background:linear-gradient(135deg,#43cea2 0%,#185a9d 100%);}" +
                ".badge{background:#e8f5e9;color:#2e7d32;}";
        String hero = "<span class=\"emoji\">&#127881;</span>" +
                "<h1>Special Day!</h1>" +
                "<p>Celebrating " + eventTitle + "</p>";
        String body = "<h2>Dear " + name + ",</h2>" +
                "<p>Today is a remarkable day that deserves to be celebrated! &#127775;</p>" +
                "<div class=\"badge\">&#127942; " + yearsPassed + " Years!</div>" +
                "<p>We hope this day brings you joy and wonderful memories. " +
                "Congratulations on this special occasion!</p>" +
                "<p>Warm regards,<br/><strong>The Reminder App Team &#128154;</strong></p>";
        return wrapHtml(css, hero, body);
    }


    private String ordinal(int n) {
        return n == 1 ? "1st" : n == 2 ? "2nd" : n == 3 ? "3rd" : n + "th";
    }


    public String buildEventEmailTemplate(String eventType, String name, String eventTitle, int yearsPassed) {
        return switch (eventType) {
            case "birthday"    -> getBirthdayTemplate(name, yearsPassed);
            case "anniversary" -> getAnniversaryTemplate(name, yearsPassed);
            default            -> getGenericTemplate(name, eventTitle, yearsPassed);
        };
    }
    public String detectEventType(String eventTitle) {
        if (eventTitle == null) return "generic";
        String lower = eventTitle.toLowerCase();
        if (lower.contains("birthday") || lower.contains("bday")) return "birthday";
        if (lower.contains("anniversary"))                         return "anniversary";
        return "generic";
    }
    public String buildEventSubject(String eventType, String ownerName, int yearsPassed) {
        return switch (eventType) {
            case "birthday"    -> "Happy Birthday, " + ownerName + "!";
            case "anniversary" -> "Happy " + ordinal(yearsPassed) + " Anniversary, " + ownerName + "!";
            default            -> "Special Day Alert for " + ownerName + "!";
        };
    }

    public String buildCustomTemplate(String subject , String body){
        String emoji    =  "&#128226;";
        String gradient = "linear-gradient(135deg,#667eea 0%,#764ba2 100%)";

        // Sanitise body and convert newlines → <br/>
        String safeBody = body.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\n", "<br/>");

        String heroHtml = "<span class=\"emoji\">" + emoji + "</span>" +
                "<h1>" + subject + "</h1>" +
                "<p>Message from Reminder App Admin</p>";

        String bodyHtml = safeBody +
                "<div style=\"height:1px;background:#eee;margin:24px 0;\"></div>" +
                "<p style=\"font-size:13px;color:#999;\">Sent via <strong>Reminder App</strong></p>";

        String extraCss = ".hero{background:" + gradient + ";}";

        return wrapHtml(extraCss, heroHtml, bodyHtml);

    }



}
