import { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { config } from "../ConsantsFile/Constants";
import "./descriptive-exam.css";

const url = config.url.BASE_URL;

const AddExamForm = () => {
  const teacher = JSON.parse(sessionStorage.getItem("active-teacher"));
  const navigate = useNavigate();

  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [errors, setErrors] = useState({});
  const [allCourses, setAllCourses] = useState([]);
  const [examRequest, setExamRequest] = useState({
    name: "",
    teacherId: teacher.id,
    courseId: "",
    gradeId: teacher.grade.id,
    startTime: "",
    endTime: "",
    duration: "",
    examType: "MCQ",
    description: "",
    topic: "",
    path: "",
  });

  useEffect(() => {
    const getAllCourse = async () => {
      const allCourse = await retrieveAllCourses(teacher.grade.id);
      if (allCourse) {
        setAllCourses(allCourse.courses || []);
      }
    };

    getAllCourse();
  }, [teacher.grade.id]);

  const retrieveAllCourses = async (gradeId) => {
    const response = await axios.get(`${url}/course/fetch/all/grade-wise?gradeId=${gradeId}`);
    return response.data;
  };

  const handleUserInput = (event) => {
    const { name, value } = event.target;

    setExamRequest((prev) => ({ ...prev, [name]: value }));

    if (name === "duration") {
      setErrors((prev) => ({
        ...prev,
        duration: validateDuration(value),
      }));
      return;
    }

    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateStartTime = (value, selectedEndTime = endTime) => {
    if (!value) {
      return "Please select the exam start time.";
    }

    if (new Date(value).getTime() < Date.now()) {
      return "Exam start time cannot be in the past.";
    }

    return "";
  };

  const validateEndTime = (selectedStartTime = startTime, value = endTime) => {
    if (!value) {
      return "Please select the exam end time.";
    }

    if (!selectedStartTime) {
      return "";
    }

    if (new Date(value).getTime() <= new Date(selectedStartTime).getTime()) {
      return "Exam end time must be greater than the start time.";
    }

    return "";
  };

  const validateDuration = (value) => {
    if (!value) {
      return "Please enter the exam duration in minutes.";
    }

    if (Number(value) <= 0) {
      return "Duration in minutes must be greater than zero.";
    }

    return "";
  };

  const validateExamFields = () => {
    const validationErrors = {
      startTime: validateStartTime(startTime, endTime),
      endTime: validateEndTime(startTime, endTime),
      duration: validateDuration(examRequest.duration),
    };

    setErrors((prev) => ({ ...prev, ...validationErrors }));

    return !Object.values(validationErrors).some(Boolean);
  };

  const handleStartTimeChange = (event) => {
    const value = event.target.value;
    setStartTime(value);
    setErrors((prev) => ({
      ...prev,
      startTime: validateStartTime(value, endTime),
      endTime: validateEndTime(value, endTime),
    }));
  };

  const handleEndTimeChange = (event) => {
    const value = event.target.value;
    setEndTime(value);
    setErrors((prev) => ({
      ...prev,
      endTime: validateEndTime(startTime, value),
    }));
  };

  const saveExam = async (event) => {
    event.preventDefault();

    if (!validateExamFields()) {
      toast.error("Please correct the highlighted exam schedule fields.");
      return;
    }

    if (!examRequest.name || !examRequest.courseId) {
      toast.error("Fill all mandatory exam details.");
      return;
    }

    const payload = {
      ...examRequest,
      startTime: String(new Date(startTime).getTime()),
      endTime: String(new Date(endTime).getTime()),
    };

    try {
      const result = await fetch(`${url}/exam/add`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const res = await result.json();
      if (!res.success) {
        toast.error(res.responseMessage || "Unable to add exam.");
        return;
      }

      const createdExam = res.exams[0];
      toast.success(res.responseMessage || "Exam added successfully.");
      setTimeout(() => {
        if (createdExam.examType === "DESCRIPTIVE") {
          navigate("/exam/descriptivequestion", { state: createdExam });
          return;
        }
        navigate("/exam/questions", { state: createdExam });
      }, 1200);
    } catch (error) {
      console.error(error);
      toast.error("It seems server is down");
    }
  };

  return (
    <div className="descriptive-shell">
      <div className="container-fluid d-flex justify-content-center">
        <div className="descriptive-panel p-3 p-md-4" style={{ maxWidth: "880px", width: "100%" }}>
          <div className="descriptive-hero mb-4">
            <div className="d-flex flex-column flex-lg-row justify-content-between gap-3 align-items-lg-center">
              <div>
                <div className="descriptive-chip mb-3">Exam Scheduling</div>
                <h2 className="mb-2">Create Exam</h2>
                <p className="mb-0 opacity-75">
                  Schedule an MCQ exam with the existing question flow or branch into the new descriptive question builder.
                </p>
              </div>
              <div className="d-flex flex-column gap-2 align-items-lg-end">
                <span className="descriptive-chip">Teacher: {teacher.firstName}</span>
                <span className="descriptive-chip">Grade: {teacher.grade?.name}</span>
              </div>
            </div>
          </div>

          <form onSubmit={saveExam}>
            <div className="row g-4">
              <div className="col-md-6">
                <label className="form-label fw-bold">Exam Name</label>
                <input
                  type="text"
                  className="form-control descriptive-input"
                  name="name"
                  placeholder="Enter exam name"
                  onChange={handleUserInput}
                  value={examRequest.name}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold">Course</label>
                <select
                  name="courseId"
                  onChange={handleUserInput}
                  className="form-control descriptive-select"
                  value={examRequest.courseId}
                >
                  <option value="">Select Course</option>
                  {allCourses.map((course) => (
                    <option value={course.id} key={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-bold">Exam Start Time</label>
                <input
                  type="datetime-local"
                  className={`form-control descriptive-input ${errors.startTime ? "validation-input" : ""}`}
                  value={startTime}
                  onChange={handleStartTimeChange}
                />
                {errors.startTime && <div className="validation-feedback">{errors.startTime}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label fw-bold">Exam End Time</label>
                <input
                  type="datetime-local"
                  className={`form-control descriptive-input ${errors.endTime ? "validation-input" : ""}`}
                  value={endTime}
                  onChange={handleEndTimeChange}
                />
                {errors.endTime && <div className="validation-feedback">{errors.endTime}</div>}
              </div>

              <div className="col-md-4">
                <label className="form-label fw-bold">Duration in Minutes</label>
                <input
                  type="number"
                  className={`form-control descriptive-input ${errors.duration ? "validation-input" : ""}`}
                  name="duration"
                  min="1"
                  placeholder="Enter duration"
                  onChange={handleUserInput}
                  value={examRequest.duration}
                />
                {errors.duration && <div className="validation-feedback">{errors.duration}</div>}
              </div>
              <div className="col-md-4">
                <label className="form-label fw-bold">Exam Type</label>
                <select
                  onChange={handleUserInput}
                  className="form-control descriptive-select"
                  name="examType"
                  value={examRequest.examType}
                >
                  <option value="MCQ">MCQ Exam</option>
                  <option value="DESCRIPTIVE">Descriptive Exam</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label fw-bold">Topic</label>
                <input
                  type="text"
                  className="form-control descriptive-input"
                  name="topic"
                  placeholder="Enter topic"
                  onChange={handleUserInput}
                  value={examRequest.topic}
                />
              </div>

              <div className="col-12">
                <label className="form-label fw-bold">Description</label>
                <textarea
                  className="form-control descriptive-textarea"
                  name="description"
                  placeholder="Describe the scope, instructions, or learning goals for this exam"
                  onChange={handleUserInput}
                  value={examRequest.description}
                />
              </div>
            </div>

            <div className="d-flex justify-content-end mt-4">
              <button type="submit" className="btn bg-color custom-bg-text px-4">
                Add Exam
              </button>
            </div>
            <ToastContainer />
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddExamForm;
