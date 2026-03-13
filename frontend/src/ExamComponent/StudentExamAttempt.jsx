import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import CountdownTimer from "./CountdownTimer";
import { config } from '../ConsantsFile/Constants';
const url = config.url.BASE_URL;

const StudentExamAttempt = () => {
  const location = useLocation();
  const exam = location.state;

  const [calculatedTime, setCalculatedTime] = useState(null);

  const handleCalculateTime = () => {
    const currentTime = new Date().getTime();
   // const now = new Date().getTime();
    //const newTime = new Date(currentTime.getTime() + 20 * 60000); // Adding 10 minutes in milliseconds
    const newTime = currentTime + (20 * 60000) ; 

    setCalculatedTime(newTime);
    exam.endTime = newTime ; 
  };


  var questions = exam.questions;
  const student = JSON.parse(sessionStorage.getItem("active-student"));
  const hasSubmitted = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [answers, setAnswers] = useState({});

  const handleCheckboxChange = (questionId, optionIndex) => {
    setAnswers((prevAnswers) => ({
      ...prevAnswers,
      [questionId]: optionIndex,
    }));
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (hasSubmitted.current) return;
    hasSubmitted.current = true;
    setIsSubmitting(true);

    // Create an array of question objects with student answers
    const studentResponses = questions.map(
      ({ id, question, options, marks, status }, index) => ({
        id,
        question,
        options,
        marks,
        status,
        answer: answers[id] !== undefined ? answers[id] : 4,
      })
    );

    // Log the array of question objects with student answers
    console.log("Student Responses:", studentResponses);

    fetch(url + "/student/answer/add", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        //    Authorization: "Bearer " + admin_jwtToken,
      },
      body: JSON.stringify({
        examId: exam.id,
        studentId: student.id,
        questions: studentResponses,
      }),
    })
      .then((result) => {
        result.json().then((res) => {
          if (res.success) {
            toast.success(res.responseMessage, {
              position: "top-center",
              autoClose: 1000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              progress: undefined,
            });

            setTimeout(() => {
              window.location.href = "/home"; // sending added exam object
            }, 2000); // Redirect after 3 seconds
          } else if (!res.success) {
            toast.error(res.responseMessage, {
              position: "top-center",
              autoClose: 1000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              progress: undefined,
            });
            setTimeout(() => {
              window.location.href = "/home";
            }, 2000); // Redirect after 3 seconds
          } else {
            toast.error("It Seems Server is down!!!", {
              position: "top-center",
              autoClose: 1000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              progress: undefined,
            });
            setTimeout(() => {
              window.location.href = "/home";
            }, 2000); // Redirect after 3 seconds
          }
        });
      })
      .catch((error) => {
        console.error(error);
        toast.error("It seems server is down", {
          position: "top-center",
          autoClose: 1000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        setTimeout(() => {
          window.location.href = "/home";
        }, 1000); // Redirect after 3 seconds
      })
      .finally(() => setIsSubmitting(false));
  };

  const autoSubmitExam = (reason, currentAnswers = answers) => {
    if (hasSubmitted.current) return;
    hasSubmitted.current = true;
    // Create an array of question objects with student answers
    const studentResponses = questions.map(
      ({ id, question, options, marks, status }, index) => ({
        id,
        question,
        options,
        marks,
        status,
        answer: currentAnswers[id] !== undefined ? currentAnswers[id] : 4, // 4 means unattempted
      })
    );

    console.log("Auto Submitting Responses:", studentResponses);

    fetch(url + "/student/answer/add", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        examId: exam.id,
        studentId: student.id,
        questions: studentResponses,
        isAutoSubmit: true,
        violationReason: reason,
      }),
    })
      .then((result) => {
        result.json().then((res) => {
          if (res.success) {
            toast.error(res.responseMessage, {
              position: "top-center",
              autoClose: 3000,
            });
            setTimeout(() => {
              window.location.href = "/home";
            }, 3000);
          } else {
             toast.error("Auto Submit Failed: " + res.responseMessage, {
               position: "top-center",
               autoClose: 3000,
             });
             setTimeout(() => {
               window.location.href = "/home";
             }, 3000);
          }
        });
      })
      .catch((error) => {
        console.error("Auto-submit error:", error);
        window.location.href = "/home";
      });
  };

  useEffect(() => {
    console.log("Updated Exam in Child Component:", exam);
    console.log('End Time starting ', exam.endTime); 
    console.log('Duration of the Exam ', exam.duration); 
    handleCalculateTime() ; 

    console.log('End time calculated one : '+ calculatedTime); 
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exam]);

  // Anti-cheating listeners (tab switch, window leave)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !hasSubmitted.current) {
         console.warn("Tab switch detected. Auto-submitting exam.");
         autoSubmitExam("Tab switch detected", answers);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers]); // Bind answers so the autoSubmit function captures the latest state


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
            <h5 className="card-title d-flex justify-content-between">
              <span className="me-5">
                {exam.name + " - " + exam.grade.name + " - " + exam.course.name}
              </span>
              
              <CountdownTimer endTime={exam.duration} onComplete={() => autoSubmitExam(null, answers)} />

            </h5>
          </div>
          <div className="card-body text-color mt-3">
            <div className="col-md-12 mb-5">
              <div className="container mt-4 d-flex justify-content-center">
                <form
                  onSubmit={(e) => handleSubmit(e)}
                  className="container mt-4"
                >
                  <div className="row">
                    {questions.map(
                      ({ id, question, options, marks }, index) => (
                        <div key={id} className="col-md-6 mb-3">
                          <p className="fw-bold text-color-second">
                            {index + 1}. {question}{" "}
                            <span className="text-color">
                              {"[" + marks + " Marks]"}
                            </span>
                          </p>
                          {options
                            .replace(/[[\]]/g, "")
                            .split(",")
                            .map((option, optionIndex) => (
                              <div key={optionIndex} className="form-check">
                                <input
                                  className="form-check-input"
                                  type="checkbox"
                                  checked={answers[id] === optionIndex}
                                  onChange={() =>
                                    handleCheckboxChange(id, optionIndex)
                                  }
                                />
                                <label className="form-check-label">
                                  {option.trim()}
                                </label>
                              </div>
                            ))}
                        </div>
                      )
                    )}
                  </div>
                  <div className="container mt-4 d-flex justify-content-center">
                    <button
                      type="submit"
                      className="btn bg-color custom-bg-text d-flex align-items-center gap-2"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                          Submitting...
                        </>
                      ) : (
                        "Submit Exam"
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentExamAttempt;
