import { useMemo, useState, useEffect } from "react";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { config } from '../ConsantsFile/Constants';
import {
  getActiveTeacher,
  getTeacherAssignedGrades,
  getTeacherGradeGuardMessage,
} from "../utils/teacherSession";
import {
  allowedDomainsMessage,
  getRegistrationFieldErrorsFromMessage,
  showErrorToast,
  showValidationToast,
  validateUserRegistration,
} from "./registerValidation";
import RegistrationOtpModal from "./RegistrationOtpModal";
const url = config.url.BASE_URL;

const UserRegister = () => {
  const navigate = useNavigate();
  const teacher = getActiveTeacher();
  const currentUrl = document.URL;
  const isStudentRoute = currentUrl.indexOf("student") !== -1;
  const assignedGrades = useMemo(
    () => getTeacherAssignedGrades(teacher),
    [teacher]
  );
  const gradeGuardMessage = useMemo(
    () => (isStudentRoute ? getTeacherGradeGuardMessage(teacher) : ""),
    [isStudentRoute, teacher]
  );

  const [user, setUser] = useState({
    firstName: "",
    lastName: "",
    emailId: "",
    password: "",
    phoneNo: "",
    street: "",
    city: "",
    pincode: "",
    role: "",
    gradeId: "",
    teacherId: "",
  });
  const [errors, setErrors] = useState({});
  const [otpSession, setOtpSession] = useState({
    isOpen: false,
    registrationToken: "",
    otpExpiresInSeconds: 0,
    resendAvailableInSeconds: 0,
  });

  useEffect(() => {
    setUser((prevUser) => {
      if (isStudentRoute) {
        return {
          ...prevUser,
          role: "Student",
          teacherId: teacher?.id ?? "",
        };
      }

      if (currentUrl.indexOf("teacher") !== -1) {
        return {
          ...prevUser,
          role: "Teacher",
        };
      }

      return prevUser;
    });
  }, [currentUrl, isStudentRoute, teacher?.id]);

  const handleUserInput = (e) => {
    const { name, value } = e.target;
    let nextValue = value;

    if (name === "emailId") {
      nextValue = value.trimStart().toLowerCase();
    }

    if (name === "phoneNo") {
      nextValue = value.replace(/\D/g, "").slice(0, 10);
    }

    setUser({ ...user, [name]: nextValue });
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const saveUser = (e) => {
    e.preventDefault();

    const validationErrors = validateUserRegistration(user, {
      requireGrade: isStudentRoute,
      requireAssignedTeacher: false,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showValidationToast(validationErrors);
      return;
    }

    fetch(url + "/user/register/request-otp", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(user),
    })
        .then((result) => {
          result.json().then((res) => {
            if (res.success) {
              toast.success(res.responseMessage, {
                position: "top-center",
                autoClose: 1400,
              });
              setOtpSession({
                isOpen: true,
                registrationToken: res.registrationToken,
                otpExpiresInSeconds: res.otpExpiresInSeconds || 0,
                resendAvailableInSeconds: res.resendAvailableInSeconds || 0,
              });
            } else {
              const serverErrors = getRegistrationFieldErrorsFromMessage(
                res.responseMessage
              );
              if (Object.keys(serverErrors).length > 0) {
                setErrors((prev) => ({ ...prev, ...serverErrors }));
              }
              showErrorToast(res.responseMessage || "It seems server is down.");
            }
          });
        })
        .catch((error) => {
          console.error(error);
          showErrorToast("It seems server is down.");
        });
  };

  return (
      <div>
        <div className="mt-2 d-flex aligns-items-center justify-content-center ms-2 me-2 mb-2">
          <div
              className="form-card border-color text-color"
              style={{ width: "50rem" }}
          >
            <div className="container-fluid">
              <div
                  className="card-header bg-color custom-bg-text mt-2 d-flex justify-content-center align-items-center"
                  style={{
                    borderRadius: "1em",
                    height: "45px",
                  }}
              >
                <h5 className="card-title">Register Here!!!</h5>
              </div>
              <div className="card-body mt-3">
                <form className="row g-3" onSubmit={saveUser} noValidate>
                  <div className="col-md-6 mb-3 text-color">
                    <label htmlFor="title" className="form-label">
                      <b>First Name</b>
                    </label>
                    <input
                        type="text"
                        className={`form-control ${errors.firstName ? "validation-input" : ""}`}
                        id="firstName"
                        name="firstName"
                        onChange={handleUserInput}
                        value={user.firstName}
                    />
                    {errors.firstName && (
                      <div className="validation-feedback">{errors.firstName}</div>
                    )}
                  </div>

                  <div className="col-md-6 mb-3 text-color">
                    <label htmlFor="title" className="form-label">
                      <b>Last Name</b>
                    </label>
                    <input
                        type="text"
                        className={`form-control ${errors.lastName ? "validation-input" : ""}`}
                        id="lastName"
                        name="lastName"
                        onChange={handleUserInput}
                        value={user.lastName}
                    />
                    {errors.lastName && (
                      <div className="validation-feedback">{errors.lastName}</div>
                    )}
                  </div>

                  {isStudentRoute && (
                    <div className="col-md-6 mb-3 text-color">
                      <label htmlFor="gradeId" className="form-label">
                        <b>Select Grade</b>
                      </label>
                      <select
                        className={`form-control ${errors.gradeId ? "validation-input" : ""}`}
                        id="gradeId"
                        name="gradeId"
                        onChange={handleUserInput}
                        value={user.gradeId}
                        disabled={assignedGrades.length === 0}
                      >
                        <option value="">Select Grade</option>
                        {assignedGrades.map((grade) => (
                          <option key={grade.id} value={grade.id}>
                            {grade.name}
                          </option>
                        ))}
                      </select>
                      {gradeGuardMessage && (
                        <div className="form-text text-danger">
                          {gradeGuardMessage}
                        </div>
                      )}
                      {errors.gradeId && (
                        <div className="validation-feedback">{errors.gradeId}</div>
                      )}
                    </div>
                  )}

                  <div className="col-md-6 mb-3 text-color">
                    <b>
                      <label className="form-label">Email Id</label>
                    </b>
                    <input
                        type="email"
                        className={`form-control ${errors.emailId ? "validation-input" : ""}`}
                        id="emailId"
                        name="emailId"
                        onChange={handleUserInput}
                        value={user.emailId}
                        maxLength={254}
                    />
                    <div className="form-text">
                      Allowed domains: {allowedDomainsMessage.replace("Email Id must use one of these domains: ", "")}
                    </div>
                    {errors.emailId && (
                      <div className="validation-feedback">{errors.emailId}</div>
                    )}
                  </div>

                  <div className="col-md-6 mb-3">
                    <label htmlFor="quantity" className="form-label">
                      <b>Password</b>
                    </label>
                    <input
                        type="password"
                        className={`form-control ${errors.password ? "validation-input" : ""}`}
                        id="password"
                        name="password"
                        onChange={handleUserInput}
                        value={user.password}
                    />
                    {errors.password && (
                      <div className="validation-feedback">{errors.password}</div>
                    )}
                  </div>

                  <div className="col-md-6 mb-3">
                    <label htmlFor="contact" className="form-label">
                      <b>Contact No</b>
                    </label>
                    <input
                        type="tel"
                        className={`form-control ${errors.phoneNo ? "validation-input" : ""}`}
                        id="phoneNo"
                        name="phoneNo"
                        onChange={handleUserInput}
                        value={user.phoneNo}
                        maxLength={10}
                    />
                    {errors.phoneNo && (
                      <div className="validation-feedback">{errors.phoneNo}</div>
                    )}
                  </div>

                  <div className="col-md-6 mb-3">
                    <label htmlFor="description" className="form-label">
                      <b> Street</b>
                    </label>
                    <textarea
                        className={`form-control ${errors.street ? "validation-input" : ""}`}
                        id="street"
                        name="street"
                        rows="3"
                        onChange={handleUserInput}
                        value={user.street}
                    />
                    {errors.street && (
                      <div className="validation-feedback">{errors.street}</div>
                    )}
                  </div>
                  <div className="col-md-6 mb-3">
                    <label htmlFor="price" className="form-label">
                      <b>City</b>
                    </label>
                    <input
                        type="text"
                        className={`form-control ${errors.city ? "validation-input" : ""}`}
                        id="city"
                        name="city"
                        onChange={handleUserInput}
                        value={user.city}
                    />
                    {errors.city && (
                      <div className="validation-feedback">{errors.city}</div>
                    )}
                  </div>

                  <div className="col-md-6 mb-3">
                    <label htmlFor="pincode" className="form-label">
                      <b>Pincode</b>
                    </label>
                    <input
                        type="text"
                        className={`form-control ${errors.pincode ? "validation-input" : ""}`}
                        id="pincode"
                        name="pincode"
                        onChange={handleUserInput}
                        value={user.pincode}
                    />
                    {errors.pincode && (
                      <div className="validation-feedback">{errors.pincode}</div>
                    )}
                  </div>

                  <div className="d-flex aligns-items-center justify-content-center">
                    <input
                        type="submit"
                        className="btn bg-color custom-bg-text"
                        value="Register User"
                    />
                  </div>
                  <ToastContainer />
                </form>
              </div>
            </div>
          </div>
        </div>
        <RegistrationOtpModal
          isOpen={otpSession.isOpen}
          registrationToken={otpSession.registrationToken}
          initialOtpExpiresInSeconds={otpSession.otpExpiresInSeconds}
          initialResendAvailableInSeconds={otpSession.resendAvailableInSeconds}
          pendingUser={user}
          onClose={() =>
            setOtpSession({
              isOpen: false,
              registrationToken: "",
              otpExpiresInSeconds: 0,
              resendAvailableInSeconds: 0,
            })
          }
          onVerified={() => {
            setOtpSession({
              isOpen: false,
              registrationToken: "",
              otpExpiresInSeconds: 0,
              resendAvailableInSeconds: 0,
            });
            setTimeout(() => {
              navigate("/aboutus");
            }, 1400);
          }}
        />
      </div>
  );
};

export default UserRegister;
