import { useState, useEffect } from "react";
import axios from "axios";
import React from "react";
import { toast } from "react-toastify";
import { config } from '../ConsantsFile/Constants';
const url = config.url.BASE_URL;

const ViewAllTeachers = () => {
  const [allTeacher, setAllTeacher] = useState([]);
  const [deactivatedTeachers, setDeactivatedTeachers] = useState([]);
  const admin_jwtToken = sessionStorage.getItem("admin-jwtToken");

  useEffect(() => {
    const getAllUsers = async () => {
      const { activeTeachers, inactiveTeachers } = await retrieveAllUser();
      if (activeTeachers) {
        setAllTeacher(activeTeachers);
      }
      if (inactiveTeachers) {
        setDeactivatedTeachers(inactiveTeachers);
      }
    };

    getAllUsers();
  }, []);

  const retrieveAllUser = async () => {
    const [teacherResponse, deactivatedTeacherResponse, gradeResponse] = await Promise.all([
      axios.get(url + "/user/fetch/role-wise?role=Teacher&status=Active"),
      axios.get(url + "/user/fetch/role-wise?role=Teacher&status=Deactivated"),
      axios.get(url + "/grade/fetch/all"),
    ]);

    const teachers = teacherResponse?.data?.users || [];
    const deactivatedTeachers = deactivatedTeacherResponse?.data?.users || [];
    const grades = gradeResponse?.data?.grades || [];

    const mapTeachersWithGrades = (teacherList) => teacherList.map((teacher) => {
      const associatedGrades = grades.filter(
        (grade) =>
          (grade?.teachers || []).some(
            (assignedTeacher) => String(assignedTeacher?.id) === String(teacher.id)
          ) || String(grade?.teacher?.id) === String(teacher.id)
      );

      return {
        ...teacher,
        associatedGrades,
      };
    });

    return {
      activeTeachers: mapTeachersWithGrades(teachers),
      inactiveTeachers: mapTeachersWithGrades(deactivatedTeachers),
    };
  };

  const deactivateUser = (userId) => {
    fetch(
      url + "/user/delete/user-id?userId=" + userId,
      {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          //    Authorization: "Bearer " + seller_jwtToken,
        },
      }
    )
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
            setAllTeacher((prevTeachers) =>
              prevTeachers.filter((teacher) => teacher.id !== userId)
            );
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
      });
  };

  const permanentlyDeleteUser = (userId) => {
    fetch(url + "/user/delete/permanent/user-id?userId=" + userId, {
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
            });
            setDeactivatedTeachers((prevTeachers) =>
              prevTeachers.filter((teacher) => teacher.id !== userId)
            );
          } else {
            toast.error(res.responseMessage, {
              position: "top-center",
              autoClose: 1000,
            });
          }
        });
      })
      .catch((error) => {
        console.error(error);
        toast.error("It seems server is down", {
          position: "top-center",
          autoClose: 1000,
        });
      });
  };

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
          <h2>All Teachers</h2>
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
                  <th scope="col">First Name</th>
                  <th scope="col">Last Name</th>
                  <th scope="col">Email Id</th>
                  <th scope="col">Phone No</th>
                  <th scope="col">Address</th>
                  <th scope="col">Grade</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {allTeacher.map((teacher) => {
                  const associatedGradeNames =
                    teacher.associatedGrades?.map((grade) => grade.name) || [];

                  return (
                    <tr key={teacher.id}>
                      <td>
                        <b>{teacher.firstName}</b>
                      </td>
                      <td>
                        <b>{teacher.lastName}</b>
                      </td>
                      <td>
                        <b>{teacher.emailId}</b>
                      </td>
                      <td>
                        <b>{teacher.phoneNo}</b>
                      </td>
                      <td>
                        <b>
                          {teacher.address.street +
                            ", " +
                            teacher.address.city +
                            ", " +
                            teacher.address.pincode}
                        </b>
                      </td>
                      <td>
                        <b>
                          {associatedGradeNames.length > 0
                            ? associatedGradeNames.join(", ")
                            : teacher.grade
                            ? teacher.grade.name
                            : "-"}
                        </b>
                      </td>
                      <td>
                        <button
                          onClick={() => deactivateUser(teacher.id)}
                          className="btn btn-sm bg-color custom-bg-text ms-2"
                        >
                          Deactivate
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
      <div className="card form-card ms-2 me-2 mb-5 shadow-lg">
        <div
          className="card-header custom-bg-text text-center bg-color"
          style={{
            borderRadius: "1em",
            height: "50px",
          }}
        >
          <h2>Deactivated Teachers</h2>
        </div>
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover text-color text-center">
              <thead className="table-bordered border-color bg-color custom-bg-text">
                <tr>
                  <th scope="col">First Name</th>
                  <th scope="col">Last Name</th>
                  <th scope="col">Email Id</th>
                  <th scope="col">Phone No</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {deactivatedTeachers.map((teacher) => (
                  <tr key={teacher.id}>
                    <td><b>{teacher.firstName}</b></td>
                    <td><b>{teacher.lastName}</b></td>
                    <td><b>{teacher.emailId}</b></td>
                    <td><b>{teacher.phoneNo}</b></td>
                    <td>
                      <button
                        onClick={() => permanentlyDeleteUser(teacher.id)}
                        className="btn btn-sm btn-danger ms-2"
                      >
                        Delete Permanently
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewAllTeachers;
