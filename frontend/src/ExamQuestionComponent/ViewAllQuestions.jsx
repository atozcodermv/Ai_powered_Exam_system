import { useState, useEffect } from "react";
import QuestionCard from "./QuestionCard";
import QuestionSpellCard from "./QuestionSpellCard";
import "../ExamComponent/descriptive-exam.css";

const ViewAllQuestions = (props) => {
  const [exam, setExam] = useState(props.exam);

  useEffect(() => {
    setExam(props.exam);
  }, [props.exam]);

  if (!exam) {
    return null;
  }

  const isDescriptive = exam.examType === "DESCRIPTIVE";
  const descriptiveQuestions = exam.descriptiveQuestions || [];

  return (
    <div className="container-fluid mt-2">
      <div className="form-card border-color">
        <div className="container-fluid">
          <div
            className="card-header bg-color custom-bg-text mt-2 d-flex justify-content-center align-items-center"
            style={{
              borderRadius: "1em",
              height: "38px",
            }}
          >
            <h5 className="card-title">Questions</h5>
          </div>
          <div className="card-body text-color mt-3">
            <div className="col-md-12 mb-5">
              {isDescriptive
                ? descriptiveQuestions.map((question, index) => (
                    <div className="descriptive-card p-3 mb-3" key={question.id || index}>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <strong>Question {index + 1}</strong>
                        <span className="descriptive-score">{question.totalMarks} Marks</span>
                      </div>
                      <p className="mb-0">{question.questionContent}</p>
                    </div>
                  ))
                : exam.questions.map((question, index) => (
                    <div key={question.id}>
                      {exam.examType === "Multiple" ? (
                        <QuestionCard question={question} serialNumber={index + 1} />
                      ) : (
                        <QuestionSpellCard question={question} serialNumber={index + 1} />
                      )}
                    </div>
                  ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewAllQuestions;
