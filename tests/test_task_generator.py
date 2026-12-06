
from pathlib import Path
import pytest

from backend.task_generator import (
    detect_code_problems,
    generate_problem_tasks
)


def test_no_problems(tmp_path):
    source = tmp_path / "clean.py"
    source.write_text(
        "def add(a, b):\n    return a + b\n",
        encoding="utf-8"
    )

    result = detect_code_problems(str(source))

    assert result["total_problems"] == 0


def test_detects_todo_comment(tmp_path):
    source = tmp_path / "todo.py"
    source.write_text(
        "# TODO: add validation\n",
        encoding="utf-8"
    )

    result = detect_code_problems(str(source))

    assert result["total_problems"] == 1
    assert result["problems"][0]["type"] == "Unfinished Work"


def test_detects_division_risk(tmp_path):
    source = tmp_path / "divide.py"
    source.write_text(
        "def divide(a, b):\n    return a / b\n",
        encoding="utf-8"
    )

    result = detect_code_problems(str(source))

    assert result["total_problems"] == 1
    assert result["problems"][0]["type"] == "Potential Division Risk"


def test_invalid_file_path():
    with pytest.raises(ValueError):
        detect_code_problems("missing_file.py")


def test_generate_problem_task():
    problem_result = {
        "file": "sample.py",
        "problems": [
            {
                "type": "Unfinished Work",
                "line": 1,
                "description": "TODO comment found"
            }
        ]
    }

    result = generate_problem_tasks(problem_result)

    assert result["total_tasks"] == 1
    assert result["tasks"][0]["title"] == "Complete Unfinished Code"
