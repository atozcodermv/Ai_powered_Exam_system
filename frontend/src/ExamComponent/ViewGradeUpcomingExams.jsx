import { useState, useEffect } from "react";
import axios from "axios";
import React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { config } from '../ConsantsFile/Constants';
const url = config.url.BASE_URL;

const ViewGradeUpcomingExams = () => {
  const [exams, setExams] = useState([]);
  const teacher = JSON.parse(sessionStorage.getItem("active-teacher"));

  let navigate = useNavigate();

  useEffect(() => {
    const getAllExams = async () => {
      if (!teacher?.grade?.id) {
        toast.error("Teacher grade details are missing.");
        return;
      }

      try {
        const allExams = await retrieveAllExams(teacher.grade.id);
        if (allExams) {
          setExams(allExams.exams || []);
        }
      } catch (error) {
        console.error(error);
        toast.error("Unable to load upcoming exams.");
      }
    };

    getAllExams();
  }, [teacher]);

  const retrieveAllExams = async (gradeId) => {
    const response = await axios.get(
      url + "/exam/fetch/upcoming/grade-wise?gradeId=" +
        gradeId +
        "&role=Teacher"
    );
    console.log(response.data);
    return response.data;
  };

  const deleteExam = (examId, e) => {
    fetch(url + "/exam/delete?examId=" + examId, {
      method: "DELETE",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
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
              window.location.href = "/home";
            }, 1000); // Redirect after 3 seconds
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
            }, 1000); // Redirect after 3 seconds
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
      });
  };

  const viewQuestions = (exam) => {
    if (exam.examType === "DESCRIPTIVE") {
      navigate("/exam/descriptivequestion", { state: exam });
      return;
    }
    navigate("/exam/questions", { state: exam });
  };

  const formatDateFromEpoch = (epochTime) => {
    const date = new Date(Number(epochTime));
    const formattedDate = date.toLocaleString(); // Adjust the format as needed

    return formattedDate;
  };

  // sending added exam object

  return (
    <div className="mt-3">
      <div
        className="card form-card ms-2 me-2 mb-5 shadow-lg"
        style={{
          height: "45rem",
        }}
      >
        <div
          className="card-header custom-bg-text text-center bg-color"
          style={{
            borderRadius: "1em",
            height: "50px",
          }}
        >
          <h2>Upcoming Exams</h2>
        </div>
        <div
          className="card-body"
          style={{
            overflowY: "auto",
          }}
        >
          <div className="table-responsive">
            <table className="table table-hover text-color text-center">
              <thead className="table-bordered border-color bg-color custom-bg-text">
                <tr>
                  <th scope="col">Exam</th>
                  <th scope="col">Course</th>
                  <th scope="col">Exam Scheduled</th>
                  <th scope="col">Added Time</th>
                  <th scope="col">Added By</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {exams.map((exam) => {
                  return (
                    <tr>
                      <td>
                        <b>{exam.name}</b>
                      </td>
                      <td>
                        <b>{exam.course.name}</b>
                      </td>
                      <td>
                        <b>
                          {formatDateFromEpoch(exam.startTime) +
                            "-" +
                            formatDateFromEpoch(exam.endTime)}
                        </b>
                      </td>
                      <td>
                        <b>{formatDateFromEpoch(exam.addedDateTime)}</b>
                      </td>
                      <td>
                        <b>{exam.teacher.firstName}</b>
                      </td>
                      <td>
                        <button
                          onClick={() => deleteExam(exam.id)}
                          className="btn btn-sm bg-color custom-bg-text ms-2"
                        >
                          Delete
                        </button>
                        <button
                          onClick={() => viewQuestions(exam)}
                          className="btn btn-sm bg-color custom-bg-text ms-2"
                        >
                          View Questions
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewGradeUpcomingExams;
