import React from "react";
import formHeader from "../assets/header/header-image2.png";

function Header() {
  return (
    <div className="header-container">
      <div>
        <img
        src={formHeader}
        alt="Form Header"
        className="header-image"
      />
      </div>

      <div className="header-text">
        <p>Mr. Ajit Galgali Documents</p>
      </div>
    </div>
  );
}

export default Header;
