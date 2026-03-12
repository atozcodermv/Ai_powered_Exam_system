package ExamPortal.services;

import ExamPortal.entities.ExpectedAnswer;
import ExamPortal.entities.DescriptiveQuestion;
import ExamPortal.repositories.ExpectedAnswerDao;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class ExpectedAnswerService {

    @Autowired
    private ExpectedAnswerDao expectedAnswerDao;

    public ExpectedAnswer saveExpectedAnswer(ExpectedAnswer expectedAnswer) {
        return expectedAnswerDao.save(expectedAnswer);
    }

    public ExpectedAnswer getExpectedAnswerByQuestion(DescriptiveQuestion question) {
        Optional<ExpectedAnswer> answer = expectedAnswerDao.findByDescriptiveQuestion(question);
        return answer.orElse(null);
    }
}
