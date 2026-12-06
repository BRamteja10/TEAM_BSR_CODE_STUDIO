
import json
from pathlib import Path


def export_task_package(task, solution, test_cases):

    package = {
        "project": "TEAM_BSR CODE STUDIO",
        "task": task,
        "reference_solution": solution,
        "test_cases": test_cases
    }

    export_folder = Path("exports")
    export_folder.mkdir(exist_ok=True)

    output_file = export_folder / "task_package.json"

    output_file.write_text(
        json.dumps(package, indent=4),
        encoding="utf-8"
    )

    return {
        "success": True,
        "message": "Task package exported successfully",
        "file": str(output_file)
    }
