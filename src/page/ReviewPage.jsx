import React from 'react';

function ReviewPage() {
  return (
    <div className="container text-center mt-4">
      <div className="row">
        <div className="col-12 col-md-6 mb-3">
          <a href="/leave-review" className="btn btn-primary w-100 py-2">
            Add Review
          </a>
        </div>

        <div className="col-12 col-md-6 mb-3">
          <a href="/reviews" className="btn btn-success w-100 py-2">
            View Reviews
          </a>
        </div>
      </div>
    </div>
  );
}

export default ReviewPage;
