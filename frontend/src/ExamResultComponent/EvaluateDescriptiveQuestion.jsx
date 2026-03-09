import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import { config } from "../ConsantsFile/Constants";
import "../ExamComponent/descriptive-exam.css";

const url = config.url.BASE_URL;

const EvaluateDescriptiveQuestion = () => {
  const teacher = JSON.parse(sessionStorage.getItem("active-teacher"));
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [scores, setScores] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadExams = async () => {
      try {
        const response = await axios.get(`${url}/descriptive/teacher/exams?teacherId=${teacher.id}`);
        setExams(response.data.exams || []);
      } catch (error) {
        console.error(error);
        toast.error("Unable to load descriptive exams.");
      }
    };

    loadExams();
  }, [teacher.id]);

  const loadSubmissions = async (exam) => {
    setSelectedExam(exam);
    setSelectedSubmission(null);
    setScores({});
    setLoading(true);

    try {
      const response = await axios.get(`${url}/descriptive/evaluation/fetch?examId=${exam.id}`);
      const fetchedSubmissions = response.data.submissions || [];
      setSubmissions(fetchedSubmissions);
      if (fetchedSubmissions.length > 0) {
        selectSubmission(fetchedSubmissions[0]);
      }
    } catch (error) {
      console.error(error);
      toast.error("Unable to load submissions.");
    } finally {
      setLoading(false);
    }
  };

  const selectSubmission = (submission) => {
    setSelectedSubmission(submission);
    const initialScores = {};
    (submission.questionEvaluations || []).forEach((item) => {
      initialScores[item.questionId] = item.score ?? 0;
    });
    setScores(initialScores);
  };

  const updateScore = (questionId, value) => {
    setScores((prev) => ({ ...prev, [questionId]: value }));
  };

  const submissionSummary = useMemo(() => {
    if (!selectedSubmission) {
      return { totalAwarded: 0, totalMarks: 0 };
    }
    const totalMarks = selectedSubmission.questionEvaluations.reduce(
      (sum, item) => sum + Number(item.totalMarks || 0),
      0
    );
    const totalAwarded = selectedSubmission.questionEvaluations.reduce(
      (sum, item) => sum + Number(scores[item.questionId] || 0),
      0
    );
    return { totalAwarded, totalMarks };
  }, [scores, selectedSubmission]);

  const submitEvaluation = async () => {
    if (!selectedExam || !selectedSubmission) {
      return;
    }

    for (const item of selectedSubmission.questionEvaluations) {
      const score = Number(scores[item.questionId]);
      if (Number.isNaN(score) || score < 0 || score > Number(item.totalMarks)) {
        toast.error(`Score for question ${item.questionId} must be between 0 and ${item.totalMarks}.`);
        return;
      }
    }

    setSaving(true);
    try {
      const response = await fetch(`${url}/descriptive/evaluation/submit`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          examId: selectedExam.id,
          studentId: selectedSubmission.student.id,
          evaluations: selectedSubmission.questionEvaluations.map((item) => ({
            questionId: item.questionId,
            score: Number(scores[item.questionId]),
          })),
        }),
      });

      const res = await response.json();
      if (!res.success) {
        toast.error(res.responseMessage || "Unable to submit evaluation.");
        return;
      }

      toast.success(res.responseMessage || "Evaluation submitted successfully.");
      await loadSubmissions(selectedExam);
    } catch (error) {
      console.error(error);
      toast.error("It seems server is down");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="descriptive-shell">
      <div className="container-fluid">
        <div className="descriptive-panel p-3 p-md-4">
          <div className="descriptive-hero mb-4">
            <div className="d-flex flex-column flex-xl-row justify-content-between gap-3 align-items-xl-center">
              <div>
                <div className="descriptive-chip mb-3">Teacher Evaluation Desk</div>
                <h2 className="mb-2">Mark Descriptive Exams</h2>
                <p className="mb-0 opacity-75">
                  Select an exam, review each student's answer sheet, and award marks question by question.
                </p>
              </div>
              <div className="d-flex flex-column gap-2 align-items-xl-end">
                <span className="descriptive-chip">Teacher: {teacher.firstName}</span>
                {selectedExam ? <span className="descriptive-chip">Exam: {selectedExam.name}</span> : null}
              </div>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-lg-4">
              <div className="descriptive-card p-3">
                <h5 className="mb-3">Descriptive Exams</h5>
                <div className="d-flex flex-column gap-3">
                  {exams.map((exam) => (
                    <div
                      key={exam.id}
                      className={`descriptive-sidebar-item ${selectedExam?.id === exam.id ? "active" : ""}`}
                      onClick={() => loadSubmissions(exam)}
                    >
                      <div className="fw-bold">{exam.name}</div>
                      <div className="descriptive-muted small mt-1">{exam.course?.name}</div>
                      <div className="descriptive-muted small">{exam.grade?.name}</div>
                    </div>
                  ))}
                  {exams.length === 0 ? <div className="descriptive-muted">No descriptive exams found.</div> : null}
                </div>
              </div>
            </div>

            <div className="col-lg-8">
              <div className="descriptive-card p-3 p-md-4">
                {!selectedExam ? <div className="descriptive-muted">Choose an exam to view submissions.</div> : null}
                {selectedExam && loading ? <div className="descriptive-muted">Loading submissions...</div> : null}
                {selectedExam && !loading && submissions.length === 0 ? (
                  <div className="descriptive-muted">No student submissions available for this exam yet.</div>
                ) : null}

                {selectedExam && !loading && submissions.length > 0 ? (
                  <>
                    <div className="d-flex flex-column flex-md-row justify-content-between gap-3 mb-4">
                      <div>
                        <h5 className="mb-2">Student Submissions</h5>
                        <div className="d-flex flex-wrap gap-2">
                          {submissions.map((submission) => (
                            <button
                              key={submission.student.id}
                              className={`btn btn-sm ${
                                selectedSubmission?.student.id === submission.student.id
                                  ? "bg-color custom-bg-text"
                                  : "btn-outline-secondary"
                              }`}
                              onClick={() => selectSubmission(submission)}
                            >
                              {submission.student.firstName} {submission.student.lastName}
                            </button>
                          ))}
                        </div>
                      </div>
                      {selectedSubmission ? (
                        <div className="descriptive-score">
                          Awarded: {submissionSummary.totalAwarded} / {submissionSummary.totalMarks}
                        </div>
                      ) : null}
                    </div>

                    {selectedSubmission ? (
                      <div className="d-flex flex-column gap-4">
                        {selectedSubmission.questionEvaluations.map((item, index) => (
                          <div className="descriptive-card p-4" key={item.questionId}>
                            <div className="d-flex flex-column flex-md-row justify-content-between gap-3 mb-3">
                              <h5 className="mb-0">Question {index + 1}</h5>
                              <div className="descriptive-score">Max Marks: {item.totalMarks}</div>
                            </div>
                            <p className="fw-bold">{item.questionContent}</p>
                            <div className="mb-3">
                              <label className="form-label fw-bold">Student Answer</label>
                              <div className="descriptive-textarea bg-light">{item.answerContent}</div>
                            </div>
                            <div className="row align-items-end g-3">
                              <div className="col-md-4">
                                <label className="form-label fw-bold">Award Score</label>
                                <input
                                  type="number"
                                  min="0"
                                  max={item.totalMarks}
                                  className="form-control descriptive-input"
                                  value={scores[item.questionId] ?? 0}
                                  onChange={(event) => updateScore(item.questionId, event.target.value)}
                                />
                              </div>
                              <div className="col-md-4">
                                <div className="descriptive-score">
                                  Status: {item.evaluationStatus || "Pending"}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}

                        <div className="d-flex justify-content-end">
                          <button className="btn bg-color custom-bg-text px-4" onClick={submitEvaluation} disabled={saving}>
                            {saving ? "Submitting..." : "Submit Evaluation"}
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

export default EvaluateDescriptiveQuestion;
