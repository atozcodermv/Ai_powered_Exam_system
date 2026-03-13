<<<<<<< HEAD
import { useState, useEffect } from "react";
=======
import { useMemo, useState, useEffect } from "react";
import axios from "axios";
>>>>>>> 722e9e9 (profile pic upload feature added)
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { config } from '../ConsantsFile/Constants';
import {
  showErrorToast,
  showValidationToast,
  validateUserRegistration,
} from "./registerValidation";
import RegistrationOtpModal from "./RegistrationOtpModal";
const url = config.url.BASE_URL;

const UserRegister = () => {
  const navigate = useNavigate();
  const teacher = JSON.parse(sessionStorage.getItem("active-teacher"));
  const currentUrl = document.URL;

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
    publicId: "",
  });
  const [errors, setErrors] = useState({});
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleProfileImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validation: File Type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Invalid file type. Please upload JPEG, PNG, or WEBP.", {
        position: "top-center",
        autoClose: 2000,
      });
      e.target.value = ""; // Reset input
      return;
    }

    // Validation: File Size (2MB = 2 * 1024 * 1024 bytes)
    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error("File size exceeds 2MB limit.", {
        position: "top-center",
        autoClose: 2000,
      });
      e.target.value = ""; // Reset input
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setIsUploading(true);
    try {
      const response = await axios.post(url + "/user/upload-profile-picture", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      if (response.data.success) {
        toast.success("Profile picture uploaded!");
        setUser(prev => ({ ...prev, publicId: response.data.publicId }));
      } else {
        toast.error("Upload failed: " + response.data.responseMessage);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to upload image to server.");
    } finally {
      setIsUploading(false);
    }
  };
  const [otpSession, setOtpSession] = useState({
    isOpen: false,
    registrationToken: "",
    otpExpiresInSeconds: 0,
    resendAvailableInSeconds: 0,
  });

  useEffect(() => {
    setUser((prevUser) => {
      if (currentUrl.indexOf("student") !== -1) {
        return {
          ...prevUser,
          role: "Student",
          gradeId: teacher?.grade?.id ?? "",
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
  }, [currentUrl, teacher?.grade?.id, teacher?.id]);

  const handleUserInput = (e) => {
    const { name, value } = e.target;
    setUser({ ...user, [name]: value });
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const saveUser = (e) => {
    e.preventDefault();

    const validationErrors = validateUserRegistration(user, {
      requireGrade: currentUrl.indexOf("student") !== -1,
      requireAssignedTeacher: false,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showValidationToast(validationErrors);
      return;
    }

    setIsSubmitting(true);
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
              showErrorToast(res.responseMessage || "It seems server is down.");
            }
          });
        })
        .catch((error) => {
          console.error(error);
          showErrorToast("It seems server is down.");
        })
        .finally(() => setIsSubmitting(false));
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
                  <div className="col-12 d-flex justify-content-center mb-4">
                    <div className="text-center">
                      <div
                        style={{
                          width: "120px",
                          height: "120px",
                          borderRadius: "50%",
                          backgroundColor: "#f5f5f5",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          margin: "0 auto",
                          overflow: "hidden",
                          border: "3px solid #3f51b5",
                          boxShadow: "0 4px 8px rgba(0,0,0,0.1)"
                        }}
                      >
                        {user.publicId ? (
                           <img src={`https://res.cloudinary.com/dh4hw20gp/image/upload/${user.publicId}`} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                           <span style={{ color: "#aaa", fontSize: "14px", fontWeight: "bold" }}>Avatar</span>
                        )}
                      </div>
                      <label className="btn btn-sm text-color mt-3 px-4 py-2" style={{ backgroundColor: "#e0eaff", fontWeight: "600", borderRadius: "20px", cursor: isUploading ? "not-allowed" : "pointer" }}>
                        {isUploading ? "Uploading..." : "Upload Picture"}
                        <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleProfileImageUpload} disabled={isUploading} />
                      </label>
                    </div>
                  </div>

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
                    />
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
                        type="text"
                        className={`form-control ${errors.phoneNo ? "validation-input" : ""}`}
                        id="phoneNo"
                        name="phoneNo"
                        onChange={handleUserInput}
                        value={user.phoneNo}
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
                        value={isSubmitting ? "Registering..." : "Register User"}
                        disabled={isSubmitting || isUploading}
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
