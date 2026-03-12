import { useEffect, useState } from "react";
import { Badge, Button, Card, Col, Form, Row } from "react-bootstrap";
import { toast } from "react-toastify";
import { config } from "../ConsantsFile/Constants";
import "./AddExamQuestion.css";

const url = config.url.BASE_URL;

const createInitialQuestionRequest = (examId) => ({
  question: "",
  option1: "",
  option2: "",
  option3: "",
  option4: "",
  correctAnswer: "",
  marks: "",
  examId: examId || "",
});

const AddExamQuestion = ({ exam, onQuestionAdded }) => {
  const [questionRequest, setQuestionRequest] = useState(
    createInitialQuestionRequest(exam?.id)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setQuestionRequest(createInitialQuestionRequest(exam?.id));
  }, [exam?.id]);

  const handleUserInput = (event) => {
    const { name, value } = event.target;

    setQuestionRequest((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetQuestionForm = () => {
    setQuestionRequest(createInitialQuestionRequest(exam?.id));
  };

  const saveExamQuestion = async (event) => {
    event.preventDefault();

    const optionValues = [
      questionRequest.option1,
      questionRequest.option2,
      questionRequest.option3,
      questionRequest.option4,
    ];

    if (!questionRequest.question.trim()) {
      toast.error("Please enter the question text.", {
        position: "top-center",
        autoClose: 1000,
      });
      return;
    }

    if (optionValues.some((option) => !option.trim())) {
      toast.error("Please fill in all four options before adding the question.", {
        position: "top-center",
        autoClose: 1200,
      });
      return;
    }

    if (questionRequest.correctAnswer === "") {
      toast.error("Please select the correct answer.", {
        position: "top-center",
        autoClose: 1000,
      });
      return;
    }

    if (Number(questionRequest.marks) <= 0) {
      toast.error("Please enter valid marks greater than zero.", {
        position: "top-center",
        autoClose: 1000,
      });
      return;
    }

    const optionPayload = `[${optionValues.join(",")}]`;

    setIsSubmitting(true);

    try {
      const result = await fetch(`${url}/exam/question/add`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: questionRequest.question.trim(),
          correctAnswer: questionRequest.correctAnswer,
          options: optionPayload,
          examId: questionRequest.examId,
          marks: questionRequest.marks,
        }),
      });

      const res = await result.json();

      if (res.success) {
        toast.success(res.responseMessage, {
          position: "top-center",
          autoClose: 1000,
        });

        onQuestionAdded?.(res.questions || []);
        resetQuestionForm();
        return;
      }

      toast.error(res.responseMessage || "Unable to add the question.", {
        position: "top-center",
        autoClose: 1200,
      });

      setTimeout(() => {
        window.location.href = "/home";
      }, 2000);
    } catch (error) {
      console.error(error);
      toast.error("It seems server is down", {
        position: "top-center",
        autoClose: 1000,
      });

      setTimeout(() => {
        window.location.href = "/home";
      }, 1000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="mcq-builder-card border-0">
      <Card.Body className="p-0">
        <div className="mcq-builder-hero">
          <div>
            <span className="mcq-builder-kicker">Question Builder</span>
            <h3 className="mcq-builder-title">Add a fresh MCQ without leftover values.</h3>
            <p className="mcq-builder-copy mb-0">
              Each successful submission resets the full form so the next question
              starts clean.
            </p>
          </div>
          <Badge pill bg="light" text="dark" className="mcq-builder-badge">
            Exam ID {exam?.id}
          </Badge>
        </div>

        <div className="mcq-builder-content">
          <div className="mcq-builder-summary">
            <div>
              <span className="mcq-builder-summary__label">Exam</span>
              <h5 className="mb-1">{exam?.name || "Untitled Exam"}</h5>
              <p className="mb-0 text-muted">
                Add objective questions, choose one correct answer, and keep the
                marks aligned for each question.
              </p>
            </div>
            <Badge className="mcq-builder-summary__badge">
              {exam?.questions?.length || 0} questions added
            </Badge>
          </div>

          <Form onSubmit={saveExamQuestion}>
            <Form.Group className="mb-4" controlId="question">
              <Form.Label className="mcq-builder-label">Question Text</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                name="question"
                placeholder="Enter the question prompt here"
                onChange={handleUserInput}
                value={questionRequest.question}
              />
            </Form.Group>

            <div className="mcq-builder-option-block">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <div>
                  <h5 className="mb-1">Answer Options</h5>
                  <p className="text-muted mb-0">
                    Fill all four options and pick the one correct answer.
                  </p>
                </div>
                <span className="mcq-builder-option-count">4 options required</span>
              </div>

              <Row className="g-3">
                {[1, 2, 3, 4].map((optionNumber) => (
                  <Col md={6} key={optionNumber}>
                    <Form.Group controlId={`option${optionNumber}`}>
                      <Form.Label className="mcq-builder-label">
                        Option {optionNumber}
                      </Form.Label>
                      <Form.Control
                        type="text"
                        name={`option${optionNumber}`}
                        placeholder={`Enter option ${optionNumber}`}
                        onChange={handleUserInput}
                        value={questionRequest[`option${optionNumber}`]}
                      />
                    </Form.Group>
                  </Col>
                ))}
              </Row>
            </div>

            <Row className="g-4 mt-1">
              <Col lg={8}>
                <div className="mcq-builder-answer-panel">
                  <h5 className="mb-1">Correct Answer</h5>
                  <p className="text-muted mb-3">
                    Select the option that should be stored as the right answer.
                  </p>
                  <div className="mcq-builder-answer-grid">
                    {[1, 2, 3, 4].map((optionNumber) => {
                      const optionValue = String(optionNumber - 1);
                      return (
                        <label
                          className="mcq-builder-answer-choice"
                          htmlFor={`correct-answer-${optionNumber}`}
                          key={optionNumber}
                        >
                          <input
                            id={`correct-answer-${optionNumber}`}
                            type="radio"
                            name="correctAnswer"
                            value={optionValue}
                            onChange={handleUserInput}
                            checked={questionRequest.correctAnswer === optionValue}
                          />
                          <span>Option {optionNumber}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </Col>

              <Col lg={4}>
                <div className="mcq-builder-marks-panel">
                  <Form.Group controlId="marks">
                    <Form.Label className="mcq-builder-label">Marks</Form.Label>
                    <Form.Control
                      type="number"
                      min="1"
                      step="1"
                      name="marks"
                      placeholder="Enter marks"
                      onChange={handleUserInput}
                      value={questionRequest.marks}
                    />
                  </Form.Group>
                  <p className="text-muted mb-0 small mt-3">
                    Use positive marks only. The form resets after each successful
                    add so you can continue with the next question immediately.
                  </p>
                </div>
              </Col>
            </Row>

            <div className="mcq-builder-actions">
              <Button
                type="button"
                variant="outline-secondary"
                onClick={resetQuestionForm}
                disabled={isSubmitting}
              >
                Clear Form
              </Button>
              <Button
                type="submit"
                className="mcq-builder-submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Adding..." : "Add Question"}
              </Button>
            </div>
          </Form>
        </div>
      </Card.Body>
    </Card>
  );
};

export default AddExamQuestion;
