import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Salary = ({ user }) => {
  const [salary, setSalary] = useState(null);
  const [baseSalary, setBaseSalary] = useState('');
  const [bonus, setBonus] = useState('');
  const [deductions, setDeductions] = useState('');
  const [payPeriod, setPayPeriod] = useState('');

  const fetchSalary = async () => {
    const res = await axios.get(`http://localhost:5000/api/salary/${user._id}`, {
      headers: { 'x-auth-token': localStorage.getItem('token') },
    });
    setSalary(res.data);
    if (res.data) {
      setBaseSalary(res.data.baseSalary);
      setBonus(res.data.bonus);
      setDeductions(res.data.deductions);
      setPayPeriod(res.data.payPeriod);
    }
  };

  useEffect(() => {
    if (user) {
      fetchSalary();
    }
  }, [user]);

  const updateSalary = async (e) => {
    e.preventDefault();
    await axios.post('http://localhost:5000/api/salary', { userId: user._id, baseSalary, bonus, deductions, payPeriod }, {
      headers: { 'x-auth-token': localStorage.getItem('token') },
    });
    fetchSalary();
  };

  return (
    <div>
      <h3>Salary</h3>
      {user.role === 'admin' ? (
        <div>
          {salary && (
            <div>
              <p>Base Salary: {salary.baseSalary}</p>
              <p>Bonus: {salary.bonus}</p>
              <p>Deductions: {salary.deductions}</p>
              <p>Pay Period: {salary.payPeriod}</p>
              <p>Net Salary: {salary.baseSalary + salary.bonus - salary.deductions}</p>
            </div>
          )}
          <form onSubmit={updateSalary}>
            <input type="number" placeholder="Base Salary" value={baseSalary} onChange={(e) => setBaseSalary(e.target.value)} />
            <input type="number" placeholder="Bonus" value={bonus} onChange={(e) => setBonus(e.target.value)} />
            <input type="number" placeholder="Deductions" value={deductions} onChange={(e) => setDeductions(e.target.value)} />
            <input type="text" placeholder="Pay Period" value={payPeriod} onChange={(e) => setPayPeriod(e.target.value)} />
            <button type="submit">Update Salary</button>
          </form>
        </div>
      ) : (
        salary && (
          <div>
            <p>Base Salary: {salary.baseSalary}</p>
            <p>Bonus: {salary.bonus}</p>
            <p>Deductions: {salary.deductions}</p>
            <p>Pay Period: {salary.payPeriod}</p>
            <p>Net Salary: {salary.baseSalary + salary.bonus - salary.deductions}</p>
          </div>
        )
      )}
    </div>
  );
};

export default Salary;

