
import { useState } from 'react'
import { Download, FileJson, CheckCircle2, AlertCircle } from 'lucide-react'
import { exportTask } from './api'

function TaskExport({ tasks = [], solution, testCases }) {
  const [busyIndex, setBusyIndex] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleExport = async (task, index) => {
    try {
      setBusyIndex(index)
      setMessage('')
      setError('')

      if (!solution) {
        throw new Error('Generate a reference solution first.')
      }

      if (!testCases || !testCases.test_cases?.length) {
        throw new Error('Generate test cases first.')
      }

      // Save the package using the backend.
      const result = await exportTask(task, solution, testCases)

      if (!result.success) {
        throw new Error(result.message || 'Export failed.')
      }

      // Download a JSON copy through the browser.
      const packageData = {
        project: 'TEAM_BSR CODE STUDIO',
        task,
        reference_solution: solution,
        test_cases: testCases
      }

      const blob = new Blob(
        [JSON.stringify(packageData, null, 4)],
        { type: 'application/json' }
      )

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = `${(task.title || 'coding-task')
        .replace(/[^a-z0-9]/gi, '_')}_package.json`

      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      setMessage(
        `Successfully exported: ${task.title}`
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyIndex(null)
    }
  }

  if (!tasks.length) {
    return (
      <section className="scanner">
        <h2>Export Task Packages</h2>
        <p>Generate coding tasks first to export them.</p>
      </section>
    )
  }

  return (
    <section className="scanner">
      <h2>Export Task Packages</h2>

      <p>
        Download your coding tasks with their reference
        solutions and test cases as JSON files.
      </p>

      <div className="task-results">
        {tasks.map((task, index) => (
          <div
            className="task-card"
            key={`${task.title}-${index}`}
          >
            <h3>
              <FileJson size={18} /> {task.title}
            </h3>

            <p>{task.description}</p>

            <p>
              <strong>Difficulty:</strong>{' '}
              {task.difficulty || 'Medium'}
            </p>

            <button
              onClick={() => handleExport(task, index)}
              disabled={busyIndex !== null}
            >
              <Download size={16} />
              {busyIndex === index
                ? 'Exporting...'
                : 'Export JSON'}
            </button>
          </div>
        ))}
      </div>

      {message && (
        <p style={{ color: '#16a34a' }}>
          <CheckCircle2 size={16} /> {message}
        </p>
      )}

      {error && (
        <p style={{ color: '#dc2626' }}>
          <AlertCircle size={16} /> {error}
        </p>
      )}
    </section>
  )
}

export default TaskExport
