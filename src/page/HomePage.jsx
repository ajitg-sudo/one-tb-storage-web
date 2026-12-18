import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

import heroImage from "../assets/homepage-image/ganpati.jpg"
import slide1 from "../assets/carousal/img-1.jpg";


function HomePage() {
  return (
    <div className="container mt-4">
    
      <div className="text-center mb-5">
        <img
          src={heroImage}
          alt="Hero"
          className="img-fluid rounded shadow"
          
        />
      </div>

     
      <div
        id="homepageCarousel"
        className="carousel slide shadow-lg rounded mb-5"
        data-bs-ride="carousel"
      >
        {/* Carousel indicators (dots) */}
        <div className="carousel-indicators">
          <button
            type="button"
            data-bs-target="#homepageCarousel"
            data-bs-slide-to="0"
            className="active"
            aria-current="true"
            aria-label="Slide 1"
          ></button>
          {/* <button
            type="button"
            data-bs-target="#homepageCarousel"
            data-bs-slide-to="1"
            aria-label="Slide 2"
          ></button>
          <button
            type="button"
            data-bs-target="#homepageCarousel"
            data-bs-slide-to="2"
            aria-label="Slide 3"
          ></button> */}
        </div>

        {/* Carousel images */}
        <div className="carousel-inner">
          <div className="carousel-item active">
            <img
              src={slide1}
              className="d-block w-100"
              alt="Slide 1"
              style={{ maxHeight: "500px" , objectFit:'contain' }}
             
            />
            
          </div>

          
        </div>

        {/* Carousel controls (arrows) */}
        <button
          className="carousel-control-prev"
          type="button"
          data-bs-target="#homepageCarousel"
          data-bs-slide="prev"
        >
          <span className="carousel-control-prev-icon" aria-hidden="true"></span>
          <span className="visually-hidden">Previous</span>
        </button>
        <button
          className="carousel-control-next"
          type="button"
          data-bs-target="#homepageCarousel"
          data-bs-slide="next"
        >
          <span className="carousel-control-next-icon" aria-hidden="true"></span>
          <span className="visually-hidden">Next</span>
        </button>
      </div>
    </div>
  );
}

export default HomePage;
