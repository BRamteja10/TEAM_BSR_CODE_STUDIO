
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from backend.scanner import scan_repository
from backend.analyzer import analyze_python_file, analyze_repository
from backend.task_generator import (
    generate_tasks,
    detect_code_problems,
    generate_problem_tasks
)
app = FastAPI(
    title="TEAM_BSR CODE STUDIO",
    description="AI-powered coding task generation and validation platform",
    version="1.0.0"
)


class ScanRequest(BaseModel):
    folder_path: str


@app.get("/")
def home():
    return {
        "message": "Welcome to TEAM_BSR CODE STUDIO!",
        "status": "Backend is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


@app.post("/scan")
def scan(request: ScanRequest):
    try:
        result = scan_repository(request.folder_path)
        return {
            "success": True,
            "data": result
        }
    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

@app.post("/analyze")
def analyze(request: ScanRequest):
    try:
        result = analyze_python_file(request.folder_path)

        return {
            "success": True,
            "analysis": result
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

@app.post("/analyze-repository")
def analyze_entire_repository(request: ScanRequest):

    try:
        result = analyze_repository(request.folder_path)

        return {
            "success": True,
            "repository_analysis": result
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

@app.post("/generate-tasks")
def create_tasks(request: ScanRequest):

    try:
        repository_analysis = analyze_repository(
            request.folder_path
        )

        task_result = generate_tasks(repository_analysis)

        return {
            "success": True,
            "repository": repository_analysis["repository"],
            "task_generation": task_result
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

@app.post("/detect-problems")
def detect_problems(request: ScanRequest):

    try:
        result = detect_code_problems(request.folder_path)

        return {
            "success": True,
            "problem_detection": result
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

@app.post("/generate-problem-tasks")
def create_problem_tasks(request: ScanRequest):

    try:
        problem_result = detect_code_problems(
            request.folder_path
        )

        task_result = generate_problem_tasks(
            problem_result
        )

        return {
            "success": True,
            "file": problem_result["file"],
            "problem_detection": problem_result,
            "task_generation": task_result
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
