package ExamPortal.services;

import ExamPortal.utility.Constants.UserRole;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender javaMailSender;
    private static final String PLATFORM_NAME = "Exam Portal";

    public EmailService(JavaMailSender javaMailSender) {
        this.javaMailSender = javaMailSender;
    }

    public void sendEmail(String to,String subject,String body) {

        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message,true);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(body,true);
            javaMailSender.send(message);
        } catch (MessagingException e) {
            e.printStackTrace();
            e.getMessage();
            throw new RuntimeException(e);
        }

    }

    public void sendRegistrationSuccessEmail(String to, String fullName, String registeredEmail, String password, String role) {
        String safeName = fullName == null || fullName.isBlank() ? "User" : fullName.trim();
        String welcomeMessage = UserRole.ROLE_TEACHER.value().equalsIgnoreCase(role)
                ? "Welcome to our Exam Portal! We are pleased to have you as part of our academic community. Your registration has been successfully completed, and your account is now active. Through this platform, you will be able to create and manage exams, monitor student performance, and contribute to a structured and efficient assessment process. Your role is essential in guiding students and maintaining the quality of the examination system. If you need any assistance while using the portal, our support team will be happy to help. We look forward to your valuable contribution and wish you a great experience using the platform."
                : "Welcome to our Exam Portal! We are delighted to have you join our learning community. Your registration has been successfully completed, and your account is now ready to use. Through this platform, you will be able to participate in exams, track your progress, and enhance your knowledge in an organized and secure environment. We encourage you to explore the portal and make the most of the learning opportunities available. If you need any assistance, our support team is always here to help. We wish you the very best in your academic journey and upcoming examinations.";
        String body = "<div style='font-family:Arial,sans-serif;color:#222;line-height:1.6;'>"
                + "<h2 style='margin-bottom:12px;'>Registration Completed Successfully</h2>"
                + "<p>Dear " + safeName + ",</p>"
                + "<p>" + welcomeMessage + "</p>"
                + "<p>You can now log in and start using the system.</p>"
                + "<div style='background:#f6f8fa;border:1px solid #d0d7de;border-radius:8px;padding:16px;margin:20px 0;'>"
                + "<p style='margin:0 0 8px 0;'><strong>Registered Email:</strong> " + registeredEmail + "</p>"
                + "<p style='margin:0;'><strong>Password:</strong> " + password + "</p>"
                + "</div>"
                + "<p>If you did not create this account, please contact support immediately.</p>"
                + "<p>Best regards,<br/>" + PLATFORM_NAME + " Team</p>"
                + "</div>";

        sendEmail(to, "Welcome to " + PLATFORM_NAME, body);
    }

    public void sendExamScheduledEmail(
            String to,
            String studentName,
            String courseName,
            String gradeName,
            String examDateTime,
            String durationInMinutes,
            String description,
            String topic,
            String examType
    ) {
        String safeName = studentName == null || studentName.isBlank() ? "Student" : studentName.trim();
        String body = "<div style='font-family:Arial,sans-serif;color:#222;line-height:1.6;'>"
                + "<h2 style='margin-bottom:12px;'>New Exam Scheduled</h2>"
                + "<p>Dear " + safeName + ",</p>"
                + "<p>We would like to inform you that a new exam has been scheduled by your teacher for your course. Please find the exam details below:</p>"
                + "<div style='background:#f6f8fa;border:1px solid #d0d7de;border-radius:8px;padding:16px;margin:20px 0;'>"
                + "<p style='margin:0 0 8px 0;'><strong>Course:</strong> " + courseName + "</p>"
                + "<p style='margin:0 0 8px 0;'><strong>Grade:</strong> " + gradeName + "</p>"
                + "<p style='margin:0 0 8px 0;'><strong>Exam Date and Time:</strong> " + examDateTime + "</p>"
                + "<p style='margin:0 0 8px 0;'><strong>Duration in Mins:</strong> " + durationInMinutes + "</p>"
                + "<p style='margin:0 0 8px 0;'><strong>Description:</strong> " + description + "</p>"
                + "<p style='margin:0 0 8px 0;'><strong>Topic:</strong> " + topic + "</p>"
                + "<p style='margin:0;'><strong>Exam Type / Exam Difficulty:</strong> " + examType + "</p>"
                + "</div>"
                + "<p>Kindly ensure that you log in to the exam portal at the scheduled time to participate in the exam.</p>"
                + "<p>We encourage you to prepare well and wish you the best of luck. If you have any questions, please contact your teacher or the support team.</p>"
                + "<p>Best regards,<br/>" + PLATFORM_NAME + " Team</p>"
                + "</div>";

        sendEmail(to, "New Exam Scheduled - " + courseName, body);
    }

    public void sendTeacherGradeAssignmentEmail(
            String to,
            String teacherName,
            String gradeName,
            String gradeDescription
    ) {
        String safeName = teacherName == null || teacherName.isBlank() ? "Teacher" : teacherName.trim();
        String safeGradeName = gradeName == null || gradeName.isBlank() ? "N/A" : gradeName.trim();
        String safeGradeDescription =
                gradeDescription == null || gradeDescription.isBlank() ? "the assigned curriculum and academic plan" : gradeDescription.trim();

        String body = "<div style='font-family:Arial,sans-serif;color:#222;line-height:1.6;'>"
                + "<h2 style='margin-bottom:12px;'>Grade Assignment Confirmation</h2>"
                + "<p>Dear " + safeName + ",</p>"
                + "<p>You have been successfully assigned to teach a new grade in the system.</p>"
                + "<div style='background:#f6f8fa;border:1px solid #d0d7de;border-radius:8px;padding:16px;margin:20px 0;'>"
                + "<p style='margin:0 0 8px 0;'><strong>Grade Name:</strong> " + safeGradeName + "</p>"
                + "<p style='margin:0;'><strong>Grade Description:</strong> " + safeGradeDescription + "</p>"
                + "</div>"
                + "<p>This grade focuses on " + safeGradeDescription + ", and you will now be responsible for managing and teaching the students enrolled in this grade.</p>"
                + "<p>Please review the course materials and prepare accordingly to ensure effective learning for the students.</p>"
                + "<p>If you have any questions regarding the syllabus, schedule, or responsibilities related to this grade, please contact the administration.</p>"
                + "<p>We wish you success in guiding and supporting the students of this grade.</p>"
                + "<p>Best regards,<br/>Administration Team</p>"
                + "</div>";

        sendEmail(to, "New Grade Assignment - " + safeGradeName, body);
    }
}
