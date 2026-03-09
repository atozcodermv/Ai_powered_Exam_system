package ExamPortal.entities;

import lombok.Getter;
import lombok.Setter;
import org.springframework.util.CollectionUtils;

import java.util.ArrayList;
import java.util.List;

@Setter
@Getter
public class DescriptiveAnswerSubmissionRequest {

    private int examId;

    private int studentId;

    private List<DescriptiveAnswerPayload> answers = new ArrayList<>();

    public static boolean validate(DescriptiveAnswerSubmissionRequest request) {
        if (request == null || request.getExamId() == 0 || request.getStudentId() == 0 || CollectionUtils.isEmpty(request.getAnswers())) {
            return false;
        }

        for (DescriptiveAnswerPayload answer : request.getAnswers()) {
            if (answer == null || answer.getQuestionId() == 0 || answer.getAnswerContent() == null || answer.getAnswerContent().isBlank()) {
                return false;
            }
        }

        return true;
    }

    @Setter
    @Getter
    public static class DescriptiveAnswerPayload {
        private int questionId;
        private String answerContent;
    }
}
