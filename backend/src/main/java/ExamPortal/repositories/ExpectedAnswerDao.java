package ExamPortal.repositories;

import ExamPortal.entities.ExpectedAnswer;
import ExamPortal.entities.DescriptiveQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ExpectedAnswerDao extends JpaRepository<ExpectedAnswer, Integer> {
    Optional<ExpectedAnswer> findByDescriptiveQuestion(DescriptiveQuestion descriptiveQuestion);
}
