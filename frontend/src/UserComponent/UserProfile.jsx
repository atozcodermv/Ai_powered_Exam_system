import { useLocation } from "react-router-dom";
import { getTeacherAssignedGrades } from "../utils/teacherSession";

const UserProfile = () => {
  const location = useLocation();
  const user = location.state;
  const teacherGrades = user?.role === "Teacher" ? getTeacherAssignedGrades(user) : [];
  const gradeLabel =
    user?.role === "Teacher"
      ? teacherGrades.length
        ? teacherGrades.map((grade) => grade.name).join(", ")
        : "-"
      : user?.grade
      ? user.grade.name
      : "-";

  return (
    <div>
      <div className="d-flex align-items-center justify-content-center ms-5 mt-1 me-5 mb-3">
        <div
          className="card rounded-card h-100 shadow-lg"
          style={{
            width: "900px",
          }}
        >
          <div className="card-body">
            <h4 className="card-title text-color-second text-center">
              Personal Detail
            </h4>
            <div>
              <p className="mb-2">
                <b>
                  Role: <span className="text-color-second"> {user.role}</span>
                </b>
              </p>
            </div>
            <div className="row mt-4">
              <div className="col-md-4">
                <p className="mb-2">
                  <b>First Name:</b> {user.firstName}
                </p>
              </div>
              <div className="col-md-4">
                <p className="mb-2">
                  <b>Last Name:</b> {user.lastName}
                </p>
              </div>
              <div className="col-md-4">
                <p className="mb-2">
                  <b>Email Id:</b> {user.emailId}
                </p>
              </div>
            </div>
            <div className="row mt-2">
              <div className="col-md-4">
                <p className="mb-2">
                  <b>Contact:</b> {user.phoneNo}
                </p>
              </div>
              <div className="col-md-4">
                <p className="mb-2">
                  <b>Address:</b>{" "}
                  {user.address.street +
                    " " +
                    user.address.city +
                    " " +
                    user.address.pincode}
                </p>
              </div>

              <div className="col-md-4">
                <p className="mb-2">
                  <b>{user?.role === "Teacher" ? "Grades" : "Grade"}:</b> {gradeLabel}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
