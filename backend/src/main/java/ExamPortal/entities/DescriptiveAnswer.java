package ExamPortal.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
@Entity
@Table(name = "descriptive_answer")
public class DescriptiveAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @ManyToOne
    @JoinColumn(name = "question_id")
    private DescriptiveQuestion question;

    @ManyToOne
    @JoinColumn(name = "student_id")
    private User student;

    @Lob
    @Column(name = "answer_content", columnDefinition = "LONGTEXT")
    private String answerContent;

    private Double score;

    @Column(name = "evaluation_status")
    private String evaluationStatus;

    @Column(name = "submit_time")
    private String submitTime;

    @Column(name = "evaluated_time")
    private String evaluatedTime;
}
