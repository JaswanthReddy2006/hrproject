import React, { useState, useEffect } from 'react';
import axios from 'axios';

const PerformanceReview = ({ user }) => {
  const [reviews, setReviews] = useState([]);
  const [reviewText, setReviewText] = useState('');
  const [points, setPoints] = useState(0);

  const fetchReviews = async () => {
    const res = await axios.get(`http://localhost:5000/api/performance/${user._id}`, {
      headers: { 'x-auth-token': localStorage.getItem('token') },
    });
    setReviews(res.data);
  };

  useEffect(() => {
    if (user) {
      fetchReviews();
    }
  }, [user]);

  const addReview = async (e) => {
    e.preventDefault();
    await axios.post('http://localhost:5000/api/performance', { userId: user._id, review: reviewText, points }, {
      headers: { 'x-auth-token': localStorage.getItem('token') },
    });
    fetchReviews();
  };

  return (
    <div>
      <h3>Performance Review</h3>
      {user.role === 'admin' && (
        <form onSubmit={addReview}>
          <textarea placeholder="Review" value={reviewText} onChange={(e) => setReviewText(e.target.value)}></textarea>
          <input type="number" placeholder="Points" value={points} onChange={(e) => setPoints(e.target.value)} />
          <button type="submit">Add Review</button>
        </form>
      )}
      <ul>
        {reviews.map((review) => (
          <li key={review._id}>{review.review} - {review.points} points</li>
        ))}
      </ul>
    </div>
  );
};

export default PerformanceReview;

