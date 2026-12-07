
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from backend.scanner import scan_repository
from backend.analyzer import analyze_python_file, analyze_repository

from backend.task_generator import (
    generate_tasks,
    detect_code_problems,
    generate_problem_tasks
)

from backend.solution_generator import generate_reference_solution
from backend.test_generator import generate_test_cases
from backend.validator import validate_division_tests
from backend.exporter import export_task_package
from backend.review import review_task

from backend.database import (
    create_tables,
    save_task,
    get_all_tasks,
    update_task_review,
    get_task_by_id
)


app = FastAPI(
    title="TEAM_BSR CODE STUDIO",
    description="AI-powered coding task generation and validation platform",
    version="1.0.0"
)




app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5176"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)




@app.on_event("startup")
def startup_event():
    create_tables()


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
            "repository": problem_result["repository"],
            "problem_detection": problem_result,
            "task_generation": task_result
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


class SolutionRequest(BaseModel):
    problem: dict


@app.post("/generate-solution")
def create_reference_solution(request: SolutionRequest):
    result = generate_reference_solution(request.problem)

    return {
        "success": result["success"],
        "reference_solution": result
    }


class TestCaseRequest(BaseModel):
    problem: dict



@app.post("/generate-test-cases")
def create_test_cases(request: TestCaseRequest):
    result = generate_test_cases(request.problem)
    return result



@app.post("/validate-tests")
def validate_tests():
    result = validate_division_tests()

    return {
        "success": True,
        "validation": result
    }


class ExportRequest(BaseModel):
    task: dict
    solution: dict
    test_cases: dict


@app.post("/export-task")
def export_task(request: ExportRequest):
    result = export_task_package(
        request.task,
        request.solution,
        request.test_cases
    )

    return result


class ReviewRequest(BaseModel):
    task: dict
    decision: str
    reviewer: str = "Human Reviewer"
    comments: str = ""


@app.post("/review-task")
def create_task_review(request: ReviewRequest):
    result = review_task(
        request.task,
        request.decision,
        request.reviewer,
        request.comments
    )

    if not result["success"]:
        raise HTTPException(
            status_code=400,
            detail=result["message"]
        )

    return result


class SaveTaskRequest(BaseModel):
    task: dict


@app.post("/save-task")
def save_generated_task(request: SaveTaskRequest):
    try:
        result = save_task(request.task)
        return result

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@app.get("/tasks")
def get_saved_tasks():
    result = get_all_tasks()

    return result


class UpdateReviewRequest(BaseModel):
    task_id: int
    review_status: str


@app.put("/tasks/review")
def update_review(request: UpdateReviewRequest):
    if request.review_status not in [
        "approved",
        "rejected",
        "pending"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Invalid review status"
        )

    result = update_task_review(
        request.task_id,
        request.review_status
    )

    if not result["success"]:
        raise HTTPException(
            status_code=404,
            detail=result["message"]
        )

    return result


@app.get("/tasks/{task_id}")
def get_task(task_id: int):
    result = get_task_by_id(task_id)

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    return {
        "success": True,
        "task": result
    }
