import { useState } from 'react'
import './App.css'

function App() {
  const [applications, setApplications] = useState([
    { id: 1, company: 'Google', role: 'Software Engineering Intern', status: 'Applied' },
    { id: 2, company: 'Microsoft', role: 'Frontend Intern', status: 'Interviewing' }
  ])

  // 1. State for form inputs
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('Applied')

  // 2. Handle form submission
  const handleAddApplication = (e) => {
    e.preventDefault() // Prevents the browser from refreshing the page

    if (!company.trim() || !role.trim()) return // Stops empty submissions

    const newApplication = {
      id: Date.now(), // Generates a simple unique ID
      company,
      role,
      status
    }

    // Add the new item to the existing list
    setApplications([...applications, newApplication])

    // Clear the form inputs
    setCompany('')
    setRole('')
    setStatus('Applied')
  }

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif', maxWidth: '600px' }}>
      <h1>Internship Tracker</h1>

      {/* Input Form */}
      <form onSubmit={handleAddApplication} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Company name"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Role (e.g., SDE Intern)"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          required
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="Applied">Applied</option>
          <option value="Interviewing">Interviewing</option>
          <option value="Offer">Offer</option>
          <option value="Rejected">Rejected</option>
        </select>
        <button type="submit">Add</button>
      </form>

      <p>Total Applications: {applications.length}</p>

      {/* Internship List */}
      <ul>
        {applications.map((item) => (
          <li key={item.id} style={{ marginBottom: '0.5rem' }}>
            <strong>{item.company}</strong> — {item.role} ({item.status})
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App
