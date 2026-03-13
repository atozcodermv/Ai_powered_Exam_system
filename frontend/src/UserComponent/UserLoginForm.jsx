import { useState, useRef, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
<<<<<<< HEAD
import { useNavigate, Link } from "react-router-dom";
=======
import { useNavigate } from "react-router-dom";
>>>>>>> 1e36dce (added the forget password model and cleanup the expected answer model)

import { config } from '../ConsantsFile/Constants';
import { showErrorToast } from "./registerValidation";
const url = config.url.BASE_URL;

const UserLoginForm = () => {
  let navigate = useNavigate();
<<<<<<< HEAD

=======
>>>>>>> 1e36dce (added the forget password model and cleanup the expected answer model)
  const [loginRequest, setLoginRequest] = useState({
    emailId: "",
    password: "",
    role: "",
  });

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1 = Email, 2 = OTP
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [isSubmittingForgot, setIsSubmittingForgot] = useState(false);
  const modalRef = useRef(null);

  useEffect(() => {
    // Close modal when clicking outside
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        closeForgotModal();
      }
    };
    if (showForgotModal) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showForgotModal]);

  const handleUserInput = (e) => {
    setLoginRequest({ ...loginRequest, [e.target.name]: e.target.value });
  };



  const loginAction = (e) => {
    e.preventDefault();

    if (
      !loginRequest.emailId.trim() ||
      !loginRequest.password.trim() ||
      !loginRequest.role.trim() ||
      loginRequest.role === "0"
    ) {
      showErrorToast("Please enter email, password, and select a role.");
      return;
    }

    console.log("loginRequest", loginRequest);
    fetch(url +  "/user/login", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(loginRequest),
    })
      .then((result) => {
        console.log("result", result);
        result.json().then((res) => {
          if (res.success) {
            console.log("Got the success response");

            if (res.jwtToken !== null) {
              if (res.user.role === "Admin") {
                sessionStorage.setItem(
                  "active-admin",
                  JSON.stringify(res.user)
                );
                sessionStorage.setItem("admin-jwtToken", res.jwtToken);
              } else if (res.user.role === "Teacher") {
                sessionStorage.setItem(
                  "active-teacher",
                  JSON.stringify(res.user)
                );
                sessionStorage.setItem("teacher-jwtToken", res.jwtToken);
              } else if (res.user.role === "Student") {
                sessionStorage.setItem(
                  "active-student",
                  JSON.stringify(res.user)
                );
                sessionStorage.setItem("student-jwtToken", res.jwtToken);
              }
            }

            if (res.jwtToken !== null) {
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
            } else {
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
          } else {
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

  const openForgotModal = (e) => {
    e.preventDefault();
    setForgotEmail(loginRequest.emailId);
    setForgotStep(1);
    setForgotOtp("");
    setShowForgotModal(true);
  };

  const closeForgotModal = () => {
    setShowForgotModal(false);
  };

  const handleSendOtp = async () => {
    if (!forgotEmail.trim()) {
      showErrorToast("Please enter an email address.");
      return;
    }

    setIsSubmittingForgot(true);
    try {
      const response = await fetch(`${url}/user/forgot-password/generate-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await response.json();

      if (response.ok && data.success) {
        toast.success(data.responseMessage);
        setForgotStep(2); // Move to OTP step
      } else {
        toast.error(data.responseMessage || "Failed to generate OTP.", {
           style: { minWidth: "350px" } // Ensure long errors render well
        });
      }
    } catch (err) {
      toast.error("Server is down or unreachable.");
    } finally {
      setIsSubmittingForgot(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!forgotOtp.trim()) {
      showErrorToast("Please enter the OTP.");
      return;
    }

    setIsSubmittingForgot(true);
    try {
      const response = await fetch(`${url}/user/forgot-password/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail, otp: forgotOtp }),
      });
      const data = await response.json();

      if (response.ok && data.success) {
        toast.success(data.responseMessage);
        closeForgotModal();
        setTimeout(() => {
          navigate("/user/forgetpassword", { state: { email: forgotEmail, otp: forgotOtp } });
        }, 500);
      } else {
        toast.error(data.responseMessage || "Invalid OTP.");
      }
    } catch (err) {
      toast.error("Server is down or unreachable.");
    } finally {
      setIsSubmittingForgot(false);
    }
  };


  return (
    <div>
      <div className="mt-2 d-flex aligns-items-center justify-content-center">
        <div className="form-card border-color" style={{ width: "25rem" }}>
          <div className="container-fluid">
            <div
              className="card-header bg-color custom-bg-text mt-2 d-flex justify-content-center align-items-center"
              style={{
                borderRadius: "1em",
                height: "38px",
              }}
            >
              <h4 className="card-title">User Login</h4>
            </div>
            <div className="card-body mt-3">
              <form>
                <div class="mb-3 text-color">
                  <label for="role" class="form-label">
                    <b>User Role</b>
                  </label>
                  <select
                    onChange={handleUserInput}
                    className="form-control"
                    name="role"
                    value={loginRequest.role}
                  >
                    <option value="">Select Role</option>
                    <option value="Admin"> Admin </option>
                    <option value="Teacher"> Teacher </option>
                    <option value="Student"> Student </option>
                  </select>
                </div>

                <div className="mb-3 text-color">
                  <label htmlFor="emailId" class="form-label">
                    <b>User Name</b>
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    id="emailId"
                    name="emailId"
                    onChange={handleUserInput}
                    value={loginRequest.emailId}
                  />
                </div>
                <div className="mb-3 text-color">
                  <label for="password" className="form-label">
                    <b>Password</b>
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    id="password"
                    name="password"
                    onChange={handleUserInput}
                    value={loginRequest.password}
                    autoComplete="on"
                  />
                </div>
                <div className="d-flex flex-column align-items-center justify-content-center mb-2">
                  <button
                    type="submit"
                    className="btn bg-color custom-bg-text mb-3"
                    style={{ width: "100%" }}
                    onClick={loginAction}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    className="btn btn-link text-decoration-none"
                    style={{ color: "#004a99", fontWeight: "bold" }}
                    onClick={openForgotModal}
                  >
                    Forgot Password?
                  </button>
                  <ToastContainer />
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0, 0, 0, 0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1050, // Higher than bootstrap navbar
            backdropFilter: "blur(4px)",
          }}
        >
          <div
            ref={modalRef}
            style={{
              backgroundColor: "white",
              padding: "2rem",
              borderRadius: "12px",
              width: "90%",
              maxWidth: "400px",
              boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
              animation: "fadeIn 0.3s ease",
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4 style={{ margin: 0, color: "#333", fontWeight: "600" }}>
                {forgotStep === 1 ? "Reset Password" : "Enter Verification OTP"}
              </h4>
              <button
                onClick={closeForgotModal}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "1.5rem",
                  cursor: "pointer",
                  color: "#666",
                }}
              >
                &times;
              </button>
            </div>

            {forgotStep === 1 ? (
              <div>
                <p style={{ color: "#666", fontSize: "0.95rem", marginBottom: "1.5rem" }}>
                  Enter your registered email address and we'll send you an OTP to reset your password.
                </p>
                <div className="mb-4">
                  <label className="form-label" style={{ fontWeight: "500" }}>Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="Enter your email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    autoFocus
                    style={{ padding: "0.6rem 1rem", borderRadius: "8px" }}
                  />
                </div>
                <button
                  className="btn w-100"
                  style={{
                    backgroundColor: "#004a99",
                    color: "white",
                    padding: "0.6rem",
                    borderRadius: "8px",
                    fontWeight: "600",
                  }}
                  onClick={handleSendOtp}
                  disabled={isSubmittingForgot}
                >
                  {isSubmittingForgot ? "Sending..." : "Send Reset Password OTP"}
                </button>
              </div>
            ) : (
              <div>
                 <p style={{ color: "#666", fontSize: "0.95rem", marginBottom: "1.5rem" }}>
                  We've sent a 6-digit OTP to <strong>{forgotEmail}</strong>. Please enter it below.
                </p>
                <div className="mb-4">
                  <label className="form-label" style={{ fontWeight: "500" }}>6-Digit OTP</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter OTP"
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value)}
                    autoFocus
                    maxLength={6}
                    style={{ padding: "0.6rem 1rem", borderRadius: "8px", letterSpacing: "2px" }}
                  />
                </div>
                <button
                  className="btn w-100"
                  style={{
                    backgroundColor: "#004a99",
                    color: "white",
                    padding: "0.6rem",
                    borderRadius: "8px",
                    fontWeight: "600",
                  }}
                  onClick={handleVerifyOtp}
                  disabled={isSubmittingForgot}
                >
                  {isSubmittingForgot ? "Verifying..." : "Verify OTP"}
                </button>
                <div className="text-center mt-3">
                   <button 
                     onClick={() => setForgotStep(1)} 
                     className="btn btn-link py-0" 
                     style={{ fontSize: "0.85rem", color: "#666", textDecoration: "none" }}
                   >
                     <i className="fa fa-arrow-left me-1"></i> Back to Email
                   </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>
    </div>
  );
};

export default UserLoginForm;
