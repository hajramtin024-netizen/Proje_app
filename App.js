import React, {useEffect, useState} from 'react';
import axios from 'axios';

function App(){
  const [payments, setPayments] = useState([]);
  useEffect(()=>{ axios.get('/api/admin/payments').then(r=>setPayments(r.data)).catch(()=>{}); }, []);
  const approve = (id)=> axios.post('/api/admin/payments/'+id+'/approve').then(()=> setPayments(payments.filter(p=>p._id!==id)));
  return (
    <div style={{padding:20}}>
      <h2>Admin - Payments</h2>
      <table border="1" cellPadding="8">
        <thead><tr><th>id</th><th>userId</th><th>amount</th><th>status</th><th>action</th></tr></thead>
        <tbody>
          {payments.map(p=>(
            <tr key={p._id}>
              <td>{p._id}</td>
              <td>{p.userId}</td>
              <td>{p.amount}</td>
              <td>{p.status}</td>
              <td><button onClick={()=>approve(p._id)}>Approve</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
