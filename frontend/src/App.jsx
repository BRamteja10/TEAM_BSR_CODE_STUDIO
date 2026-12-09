
import { useEffect, useState } from 'react'
import TaskReview from './TaskReview'
import TaskExport from './TaskExport'
import SavedTasks from './SavedTasks'

import {
  checkBackend,
  scanRepository,
  generateProblemTasks,
  generateReferenceSolution,
  generateTestCases,
  validateTests
} from './api'

import {
  FolderSearch,
  ClipboardList,
  Code2,
  FlaskConical,
  ShieldCheck,
  ClipboardCheck,
  FileCode,
  CheckCircle2
} from 'lucide-react'

import './App.css'

const features = [
  {
    title: 'Repository Scanner',
    description: 'Scan and explore software repositories.',
    icon: FolderSearch,
    button: 'Scan Repository'
  },
  {
    title: 'Task Generator',
    description: 'Generate coding tasks from detected problems.',
    icon: ClipboardList,
    button: 'Generate Tasks'
  },
  {
    title: 'Reference Solution',
    description: 'Create reference solutions for coding tasks.',
    icon: Code2,
    button: 'View Solutions'
  },
  {
    title: 'Test Generator',
    description: 'Generate test cases for coding tasks.',
    icon: FlaskConical,
    button: 'Generate Tests'
  },
  {
    title: 'Validation Runner',
    description: 'Validate coding solutions and test results.',
    icon: ShieldCheck,
    button: 'Run Validation'
  },
  {
    title: 'Task Review',
    description: 'Review and approve generated coding tasks.',
    icon: ClipboardCheck,
    button: 'Review Tasks'
  }
]

function App() {
  const [backendStatus, setBackendStatus] = useState('Checking...')
  const [folderPath, setFolderPath] = useState('')
  const [scanResult, setScanResult] = useState(null)
  const [scanError, setScanError] = useState('')
  const [scanning, setScanning] = useState(false)

  const [generatedTasks, setGeneratedTasks] = useState(null)
  const [taskError, setTaskError] = useState('')
  const [generatingTasks, setGeneratingTasks] = useState(false)

  const [selectedTask, setSelectedTask] = useState('')
  const [referenceSolution, setReferenceSolution] = useState(null)
  const [solutionError, setSolutionError] = useState('')
  const [generatingSolution, setGeneratingSolution] = useState(false)
  const [solutionCopied, setSolutionCopied] = useState(false)
  const [testCases, setTestCases] = useState(null)
const [testError, setTestError] = useState('')
const [generatingTests, setGeneratingTests] = useState(false)

const [validationResult, setValidationResult] = useState(null)
const [validationError, setValidationError] = useState('')
const [validating, setValidating] = useState(false)
  async function handleScan() {
    if (!folderPath.trim()) {
      setScanError('Please enter a repository folder path.')
      return
    }

    setScanning(true)
    setScanError('')
    setScanResult(null)

    try {
      const result = await scanRepository(folderPath)
      setScanResult(result.data)
    } catch (error) {
      setScanError(error.message)
    } finally {
      setScanning(false)
    }
  }

  async function handleGenerateTasks() {
    if (!folderPath.trim()) {
      setTaskError('Please enter a repository folder path.')
      return
    }

    setGeneratingTasks(true)
    setTaskError('')
    setGeneratedTasks(null)
    setSelectedTask('')
    setReferenceSolution(null)
    setSolutionCopied(false)

    try {
      const result = await generateProblemTasks(folderPath)
      setGeneratedTasks(result)
    } catch (error) {
      setTaskError(error.message)
    } finally {
      setGeneratingTasks(false)
    }
  }

  useEffect(() => {
    checkBackend().then((data) => {
      setBackendStatus(
        data.status === 'healthy' ? 'Connected' : 'Disconnected'
      )
    })
  }, [])

  const handleGenerateSolution = async () => {
    if (!selectedTask) {
      setSolutionError('Please select a task first.')
      return
    }

    const tasks =
      generatedTasks?.task_generation?.tasks ??
      generatedTasks?.tasks ??
      []

    const task = tasks.find(
      (item) => item.title === selectedTask
    )

    if (!task) {
      setSolutionError('Selected task not found.')
      return
    }

    const problemType =
      task.title === 'Handle Division by Zero'
        ? 'Potential Division Risk'
        : task.title === 'Complete Unfinished Code'
          ? 'Unfinished Work'
          : null

    if (!problemType) {
      setSolutionError(
        'Reference solution is not available for this task type yet.'
      )
      return
    }

    try {
      setGeneratingSolution(true)
      setSolutionError('')
      setReferenceSolution(null)
      setSolutionCopied(false)

      const result = await generateReferenceSolution({
        type: problemType,
        description: task.description,
        file: task.target_file,
        line: task.target_line
      })

      setReferenceSolution(result.reference_solution)
    } catch (error) {
      setSolutionError(error.message)
    } finally {
      setGeneratingSolution(false)
    }
  }

  const handleCopySolution = async () => {
    const code = referenceSolution?.reference_solution

    if (!code) {
      return
    }

    try {
      await navigator.clipboard.writeText(code)
      setSolutionCopied(true)
      setSolutionError('')
    } catch (error) {
      setSolutionError('Unable to copy solution.')
    }
  }


const handleValidateTests = async () => {
  try {
    setValidating(true)
    setValidationError('')
    setValidationResult(null)

    const result = await validateTests()

    if (result.success) {
      setValidationResult(result.validation)
    } else {
      setValidationError(result.message || 'Validation failed.')
    }

  } catch (error) {
    setValidationError(error.message)
  } finally {
    setValidating(false)
  }
}

const handleGenerateTests = async () => {
  if (!selectedTask) {
    setTestError('Please select a task first.')
    return
  }

  const tasks =
    generatedTasks?.task_generation?.tasks ??
    generatedTasks?.tasks ??
    []

  const task = tasks.find(
    (item) => item.title === selectedTask
  )

  if (!task) {
    setTestError('Selected task not found.')
    return
  }

  const problemType =
    task.title === 'Handle Division by Zero'
      ? 'Potential Division Risk'
      : task.title === 'Complete Unfinished Code'
        ? 'Unfinished Work'
        : null

  if (!problemType) {
    setTestError('Test cases are not available for this task type yet.')
    return
  }

  try {
    setGeneratingTests(true)
    setTestError('')
    setTestCases(null)

    const result = await generateTestCases({
      type: problemType,
      description: task.description,
      file: task.target_file,
      line: task.target_line
    })

    setTestCases(result)
  } catch (error) {
    setTestError(error.message)
  } finally {
    setGeneratingTests(false)
  }
}

  return (
    <div className="app">
      <header className="header">
        <h1>TEAM BSR CODE STUDIO</h1>
        <p>AI-Powered Coding Task Factory</p>
      </header>

      <main className="dashboard">
        <section className="welcome">
          <h2>Welcome to Code Studio</h2>

          <p>
            Analyze repositories, generate coding tasks,
            create solutions and validate test cases.
          </p>

          <p>
            Backend Status: {backendStatus}
          </p>
        </section>

        <section className="scanner">
          <h2>Repository Scanner</h2>

          <input
            type="text"
            placeholder="Enter repository folder path"
            value={folderPath}
            onChange={(e) => setFolderPath(e.target.value)}
          />

          <p>Entered Path: {folderPath}</p>

          <button onClick={handleScan} disabled={scanning}>
            {scanning ? 'Scanning...' : 'Scan Repository'}
          </button>

          {scanError && <p>{scanError}</p>}

          {scanResult && (
            <div>
              <h3>Scan Results</h3>

              <p>Repository: {scanResult.repository}</p>
              <p>Total Files: {scanResult.total_files}</p>
              <p>Total Folders: {scanResult.total_folders}</p>

              <h4>Programming Languages</h4>

              {Object.entries(scanResult.languages).map(
                ([language, count]) => (
                  <p key={language}>
                    {language}: {count} files
                  </p>
                )
              )}

              <h4>Test Files ({scanResult.test_files.length})</h4>

              {scanResult.test_files.map((file, index) => (
                <p key={index}>{file}</p>
              ))}

              <h4>
                Dependency Files ({scanResult.dependency_files.length})
              </h4>

              {scanResult.dependency_files.map((file, index) => (
                <p key={index}>{file}</p>
              ))}
            </div>
          )}
        </section>

        <section className="scanner">
          <h2>Task Generator</h2>
          <p>Generate coding tasks from repository problems.</p>

          <button
            onClick={handleGenerateTasks}
            disabled={generatingTasks}
          >
            {generatingTasks
              ? 'Generating Tasks...'
              : 'Generate Coding Tasks'}
          </button>

          {taskError && <p>{taskError}</p>}

          {generatedTasks && (
            <div className="task-results">
              <div className="task-results-header">
                <h3>Generated Coding Tasks</h3>

                <span className="task-count">
                  {generatedTasks.task_generation?.total_tasks ??
                    generatedTasks.total_tasks ??
                    generatedTasks.tasks?.length ??
                    0} Tasks
                </span>
              </div>

              {(generatedTasks.task_generation?.tasks ??
                generatedTasks.tasks ??
                []).length === 0 ? (
                <p>No coding tasks were generated.</p>
              ) : (
                (generatedTasks.task_generation?.tasks ??
                  generatedTasks.tasks).map((task, index) => (
                  <div className="task-card" key={index}>
                    <div className="task-card-top">
                      <span className="task-number">
                        Task #{index + 1}
                      </span>

                      <span className="task-difficulty">
                        {task.difficulty}
                      </span>
                    </div>

                    <h3>{task.title}</h3>
                    <p>{task.description}</p>

                    <div className="task-details">
                      <p>
                        <FileCode size={17} />
                        <strong>File:</strong> {task.target_file}
                      </p>

                      {task.target_line && (
                        <p>
                          <strong>Line:</strong> {task.target_line}
                        </p>
                      )}

                      <p>
                        <strong>Type:</strong> {task.task_type}
                      </p>
                    </div>

                    <div className="acceptance-section">
                      <h4>
                        <CheckCircle2 size={18} />
                        Acceptance Criteria
                      </h4>

                      <ul>
                        {(task.acceptance_criteria || []).map(
                          (criterion, criterionIndex) => (
                            <li key={criterionIndex}>
                              {criterion}
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </section>
        {/* Task Review Section */}
<TaskReview
  tasks={
    generatedTasks?.task_generation?.tasks ??
    generatedTasks?.tasks ??
    []
  }
/>
{/* Task Export Section */}
<TaskExport
  tasks={
    generatedTasks?.task_generation?.tasks ??
    generatedTasks?.tasks ??
    []
  }
  solution={referenceSolution}
  testCases={testCases}
/>
{/* Save & View Tasks Section */}
<SavedTasks
  tasks={
    generatedTasks?.task_generation?.tasks ??
    generatedTasks?.tasks ??
    []
  }
/>

        {/* Reference Solution Section */}
        <section className="scanner">
          <h2>Reference Solution Generator</h2>

          <p>
            Select a generated coding task to view its reference solution.
          </p>

          <select
            value={selectedTask}
            onChange={(e) => {
              setSelectedTask(e.target.value)
              setReferenceSolution(null)
              setSolutionError('')
              setSolutionCopied(false)
            }}
          >
            <option value="">Select a coding task</option>

            {(generatedTasks?.task_generation?.tasks ??
              generatedTasks?.tasks ??
              []).map((task, index) => (
              <option key={index} value={task.title}>
                {task.title}
              </option>
            ))}
          </select>

          <button
            onClick={handleGenerateSolution}
            disabled={generatingSolution}
          >
            {generatingSolution
              ? 'Generating Solution...'
              : 'Generate Reference Solution'}
          </button>

          {solutionError && <p>{solutionError}</p>}

          {referenceSolution && (
            <div className="solution-result">
              <h3>Reference Solution</h3>

              <pre>
                {referenceSolution.reference_solution ||
                  'No solution available.'}
              </pre>

              <button onClick={handleCopySolution}>
                {solutionCopied ? 'Copied!' : 'Copy Solution'}
              </button>

              <p>
                {referenceSolution.explanation}
              </p>
            </div>
          )}
        </section>

        {/* Test Case Generator Section */}
        <section className="scanner">
          <h2>Test Case Generator</h2>

          <p>Generate test cases for your selected coding task.</p>

          <button
            onClick={handleGenerateTests}
            disabled={generatingTests}
          >
            {generatingTests ? 'Generating Tests...' : 'Generate Test Cases'}
          </button>
          <button
  onClick={handleValidateTests}
  disabled={validating}
>
  {validating ? 'Validating...' : 'Run Validation'}
</button>

          {testError && <p>{testError}</p>}

          {testCases && (
            <div className="task-results">
              <h3>Generated Test Cases</h3>

              <p>Total Test Cases: {testCases.total_test_cases}</p>

              {(testCases.test_cases || []).map((test, index) => (
                <div className="task-card" key={index}>
                  <h4>Test Case #{index + 1}: {test.name}</h4>
                  <p><strong>Input:</strong> {test.input}</p>
                  <p><strong>Expected Output:</strong> {test.expected_output}</p>
                </div>
              ))}
            </div>
          )}
                    {validationError && <p>{validationError}</p>}

          {validationResult && (
            <div className="task-results">
              <h3>Validation Results</h3>
              <p>Total Tests: {validationResult.total_tests}</p>
              <p>Passed: {validationResult.passed}</p>
              <p>Failed: {validationResult.failed}</p>

              {validationResult.results.map((test, index) => (
                <div className="task-card" key={index}>
                  <h4>{test.test_name}</h4>
                  <p>Expected: {test.expected}</p>
                  <p>Actual: {test.actual}</p>
                  <p>Status: <strong>{test.status}</strong></p>
                </div>
              ))}
            </div>
          )}
          
        </section>


        <section className="cards">
          {features.map((feature, index) => {
            const Icon = feature.icon

            return (
              <div className="card" key={index}>
                <Icon size={32} />
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <button>{feature.button}</button>
              </div>
            )
          })}
        </section>
      </main>
    </div>
  )
}

export default App
