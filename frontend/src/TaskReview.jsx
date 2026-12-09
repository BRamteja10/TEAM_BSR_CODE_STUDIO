
import { useEffect, useState } from 'react'
import { CheckCircle2, XCircle, Clock } from 'lucide-react'
import { saveTask, updateTaskReview } from './api'

function TaskReview({ tasks = [] }) {
  const [reviewStatuses, setReviewStatuses] = useState({})
  const [savedIds, setSavedIds] = useState({})
  const [busyIndex, setBusyIndex] = useState(null)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    setReviewStatuses({})
    setSavedIds({})
    setErrors({})
  }, [tasks])

  const handleReview = async (task, index, decision) => {
    try {
      setBusyIndex(index)

      setErrors(previous => ({
        ...previous,
        [index]: ''
      }))

      let taskId = savedIds[index]

      // Save the task before updating its review status.
      if (!taskId) {
        const saved = await saveTask(task)

        if (!saved.success || !saved.task_id) {
          throw new Error('Task could not be saved.')
        }

        taskId = saved.task_id

        setSavedIds(previous => ({
          ...previous,
          [index]: taskId
        }))
      }

      await updateTaskReview(taskId, decision)

      setReviewStatuses(previous => ({
        ...previous,
        [index]: decision
      }))
    } catch (error) {
      setErrors(previous => ({
        ...previous,
        [index]: error.message
      }))
    } finally {
      setBusyIndex(null)
    }
  }

  if (!tasks.length) {
    return (
      <section className="scanner">
        <h2>Task Review & Approval</h2>
        <p>Generate coding tasks first to review them here.</p>
      </section>
    )
  }

  return (
    <section className="scanner">
      <h2>Task Review & Approval</h2>

      <p>
        Review generated coding tasks and approve or reject them.
        Your decisions are saved in the database.
      </p>

      <div className="task-results">
        {tasks.map((task, index) => {
          const status = reviewStatuses[index] || 'pending'
          const isBusy = busyIndex === index

          return (
            <div className="task-card" key={`${task.title}-${index}`}>
              <h3>{task.title}</h3>

              <p>{task.description}</p>

              <p>
                <strong>Difficulty:</strong>{' '}
                {task.difficulty || 'Medium'}
              </p>

              <p>
                <strong>Review Status:</strong>{' '}
                <span
                  style={{
                    fontWeight: 'bold',
                    color:
                      status === 'approved'
                        ? '#16a34a'
                        : status === 'rejected'
                          ? '#dc2626'
                          : '#d97706'
                  }}
                >
                  {status.toUpperCase()}
                </span>
              </p>

              <div style={{
                display: 'flex',
                gap: '10px',
                flexWrap: 'wrap',
                marginTop: '15px'
              }}>
                <button
                  onClick={() => handleReview(task, index, 'approved')}
                  disabled={isBusy}
                >
                  <CheckCircle2 size={16} />
                  {isBusy ? 'Saving...' : 'Approve'}
                </button>

                <button
                  onClick={() => handleReview(task, index, 'rejected')}
                  disabled={isBusy}
                >
                  <XCircle size={16} />
                  Reject
                </button>
              </div>

              {errors[index] && (
                <p style={{ color: '#dc2626' }}>
                  {errors[index]}
                </p>
              )}

              {status === 'pending' && (
                <p>
                  <Clock size={15} /> Awaiting review
                </p>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default TaskReview
