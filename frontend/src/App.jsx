import { useEffect, useState } from 'react'
import {
  checkBackend,
  scanRepository,
  generateProblemTasks
} from './api'
import {
  FolderSearch,
  ClipboardList,
  Code2,
  FlaskConical,
  ShieldCheck,
  ClipboardCheck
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
{Object.entries(scanResult.languages).map(([language, count]) => (
  <p key={language}>{language}: {count} files</p>
))}

<h4>Test Files ({scanResult.test_files.length})</h4>
{scanResult.test_files.map((file, index) => (
  <p key={index}>{file}</p>
))}

<h4>Dependency Files ({scanResult.dependency_files.length})</h4>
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
            {generatingTasks ? 'Generating Tasks...' : 'Generate Coding Tasks'}
          </button>

          {taskError && <p>{taskError}</p>}

          {generatedTasks && (
            <div>
              <h3>Task Generation Results</h3>
              <pre>{JSON.stringify(generatedTasks, null, 2)}</pre>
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
