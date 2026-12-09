
import { useEffect, useState } from 'react'
import {
  Save,
  RefreshCw,
  Eye,
  CheckCircle2,
  AlertCircle,
  Database
} from 'lucide-react'

import {
  saveTask,
  getSavedTasks,
  getTaskDetails
} from './api'

function SavedTasks({ tasks = [] }) {
  const [savedTasks, setSavedTasks] = useState([])
  const [loading, setLoading] = useState(false)
  const [savingIndex, setSavingIndex] = useState(null)
  const [selectedTask, setSelectedTask] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadSavedTasks = async () => {
    try {
      setLoading(true)
      setError('')

      const result = await getSavedTasks()

      setSavedTasks(result.tasks || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSavedTasks()
  }, [])

  const handleSave = async (task, index) => {
    try {
      setSavingIndex(index)
      setMessage('')
      setError('')

      // Avoid saving an identical task twice.
      const alreadySaved = savedTasks.some(
        saved =>
          saved.title === task.title &&
          saved.description === task.description
      )

      if (alreadySaved) {
        setMessage('This task is already saved.')
        return
      }

      const result = await saveTask(task)

      if (!result.success) {
        throw new Error(result.message || 'Task could not be saved.')
      }

      setMessage(`Successfully saved: ${task.title}`)

      await loadSavedTasks()
    } catch (err) {
      setError(err.message)
    } finally {
      setSavingIndex(null)
    }
  }

  const handleView = async (taskId) => {
    try {
      setError('')
      setMessage('')

      const result = await getTaskDetails(taskId)

      setSelectedTask(result.task || result)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="scanner">
      <h2>
        <Database size={22} /> Save & View Tasks
      </h2>

      <p>
        Save generated coding tasks permanently and view
        tasks stored in your database.
      </p>

      <h3>Generated Tasks</h3>

      {!tasks.length ? (
        <p>Generate coding tasks first to save them.</p>
      ) : (
        <div className="task-results">
          {tasks.map((task, index) => (
            <div
              className="task-card"
              key={`${task.title}-${index}`}
            >
              <h3>{task.title}</h3>

              <p>{task.description}</p>

              <p>
                <strong>Difficulty:</strong>{' '}
                {task.difficulty || 'Medium'}
              </p>

              <button
                onClick={() => handleSave(task, index)}
                disabled={savingIndex !== null}
              >
                <Save size={16} />
                {savingIndex === index
                  ? 'Saving...'
                  : 'Save Task'}
              </button>
            </div>
          ))}
        </div>
      )}

      <hr />

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '12px',
        flexWrap: 'wrap'
      }}>
        <h3>Saved Tasks ({savedTasks.length})</h3>

        <button
          onClick={loadSavedTasks}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {loading && <p>Loading saved tasks...</p>}

      {!loading && savedTasks.length === 0 && (
        <p>No saved tasks found in the database.</p>
      )}

      <div className="task-results">
        {savedTasks.map(task => (
          <div
            className="task-card"
            key={task.id}
          >
            <h3>{task.title}</h3>

            <p>{task.description}</p>

            <p>
              <strong>Difficulty:</strong>{' '}
              {task.difficulty || 'Medium'}
            </p>

            <p>
              <strong>Review Status:</strong>{' '}
              {(task.review_status || 'pending').toUpperCase()}
            </p>

            <button
              onClick={() => handleView(task.id)}
            >
              <Eye size={16} />
              View Details
            </button>
          </div>
        ))}
      </div>

      {selectedTask && (
        <div className="task-card" style={{ marginTop: '20px' }}>
          <h3>Task Details</h3>

          <p>
            <strong>ID:</strong>{' '}
            {selectedTask.id}
          </p>

          <p>
            <strong>Title:</strong>{' '}
            {selectedTask.title}
          </p>

          <p>
            <strong>Description:</strong>{' '}
            {selectedTask.description}
          </p>

          <p>
            <strong>Difficulty:</strong>{' '}
            {selectedTask.difficulty || 'Medium'}
          </p>

          <p>
            <strong>Review Status:</strong>{' '}
            {(selectedTask.review_status || 'pending').toUpperCase()}
          </p>

          <button onClick={() => setSelectedTask(null)}>
            Close Details
          </button>
        </div>
      )}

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

export default SavedTasks
