package ExamPortal.config;

import ExamPortal.entities.Grade;
import ExamPortal.entities.User;
import ExamPortal.services.GradeService;
import ExamPortal.services.UserService;
import ExamPortal.utility.Constants.ActiveStatus;
import ExamPortal.utility.Constants.UserRole;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Comparator;
import java.util.List;

/**
 * Backfills student -> grade mappings for legacy rows that only had teacher_id.
 * Idempotent: only updates students with null grade.
 */
@Component
public class StudentGradeBackfillRunner implements CommandLineRunner {

    private static final Logger LOG = LoggerFactory.getLogger(StudentGradeBackfillRunner.class);

    @Autowired
    private UserService userService;

    @Autowired
    private GradeService gradeService;

    @Override
    public void run(String... args) {
        try {
            List<User> legacyStudents = this.userService.getUsersByRoleAndGradeIsNullAndTeacherIsNotNullAndStatus(
                    UserRole.ROLE_STUDENT.value(),
                    ActiveStatus.ACTIVE.value()
            );

            if (legacyStudents == null || legacyStudents.isEmpty()) {
                return;
            }

            int updatedCount = 0;
            for (User student : legacyStudents) {
                if (student == null || student.getTeacher() == null || student.getGrade() != null) {
                    continue;
                }

                List<Grade> teacherGrades = this.gradeService.getGradesByTeacherAndStatus(
                        student.getTeacher(),
                        ActiveStatus.ACTIVE.value()
                );

                Grade selectedGrade = teacherGrades == null
                        ? null
                        : teacherGrades.stream()
                        .filter(grade -> grade != null && grade.getId() != 0)
                        .min(Comparator.comparingInt(Grade::getId))
                        .orElse(null);

                if (selectedGrade == null) {
                    continue;
                }

                student.setGrade(selectedGrade);
                updatedCount++;
            }

            if (updatedCount > 0) {
                this.userService.updateAllUser(legacyStudents);
                LOG.info("Backfilled grade for {} legacy student(s).", updatedCount);
            }
        } catch (Exception ex) {
            // Don't block startup; this is a best-effort data fix for legacy installs.
            LOG.warn("Student grade backfill failed: {}", ex.getMessage());
        }
    }
}

