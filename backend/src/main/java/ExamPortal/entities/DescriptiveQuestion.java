package ExamPortal.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
@Entity
@Table(name = "descriptive_question")
public class DescriptiveQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @ManyToOne
    @JoinColumn(name = "exam_id")
    @JsonIgnore
    private Exam exam;

    @Lob
    @Column(name = "question_content", columnDefinition = "LONGTEXT")
    private String questionContent;

    @Column(name = "total_marks")
    private double totalMarks;

    @Column(name = "created_at")
    private String createdTime;

    @Column(name = "updated_at")
    private String updatedTime;

    @Transient
    private String answerContent;

    @Transient
    private Double awardedScore;

    @Transient
    private String evaluationStatus;
}
