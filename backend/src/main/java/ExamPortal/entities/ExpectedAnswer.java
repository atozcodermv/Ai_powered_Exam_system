package ExamPortal.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
@Entity
@Table(name = "expected_answer")
public class ExpectedAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @ManyToOne
    @JoinColumn(name = "question_id")
    @JsonIgnore
    private DescriptiveQuestion descriptiveQuestion;

    @Lob
    @Column(name = "expected_answer", columnDefinition = "LONGTEXT")
    private String expectedAnswer;
}
