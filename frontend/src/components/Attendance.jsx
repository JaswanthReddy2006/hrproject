import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Attendance = ({ user }) => {
  const [attendance, setAttendance] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState('Present');

  const fetchAttendance = async () => {
    const res = await axios.get(`http://localhost:5000/api/attendance/${user._id}`, {
      headers: { 'x-auth-token': localStorage.getItem('token') },
    });
    setAttendance(res.data);
  };

  useEffect(() => {
    if (user) {
      fetchAttendance();
    }
  }, [user]);

  const markAttendance = async (e) => {
    e.preventDefault();
    await axios.post('http://localhost:5000/api/attendance', { userId: user._id, date, status }, {
      headers: { 'x-auth-token': localStorage.getItem('token') },
    });
    fetchAttendance();
  };

  return (
    <div>
      <h3>Attendance</h3>
      {user.role === 'admin' && (
        <form onSubmit={markAttendance}>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
            <option value="Leave">Leave</option>
          </select>
          <button type="submit">Mark Attendance</button>
        </form>
      )}
      <ul>
        {attendance.map((att) => (
          <li key={att._id}>{new Date(att.date).toLocaleDateString()} - {att.status}</li>
        ))}
      </ul>
    </div>
  );
};

export default Attendance;

