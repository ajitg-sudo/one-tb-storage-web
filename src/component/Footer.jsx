import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";

function Footer() {
  return (
    <footer className="footer  text-light py-3 mt-auto">
      <div className="container text-center">
        <small className="mb-0">
          Developed by{" "}
         <a
          href="https://ideatore.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-light text-decoration-underline"
          
        >
          Ideatore Interactive Solutions Pvt. Ltd.
        </a>
        </small>
      </div>
    </footer>
  );
}

export default Footer;
