import { Link } from "react-router-dom";

const NormalHeader = () => {
  return (
      <ul class="navbar-nav ms-auto mb-2 mb-lg-0 me-5">
          <li className="nav-item">
              <Link to="/user/login" class="nav-link active" aria-current="page">
                  <b className="text-color">Login User</b>
              </Link>

          </li>
          <li className="nav-item">
              <Link to="/user/studentregister" class="nav-link active" aria-current="page">
                  <b className="text-color">student Register</b>
              </Link>

          </li>

      </ul>
  );
};

export default NormalHeader;
