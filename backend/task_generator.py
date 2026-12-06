
def generate_tasks(repository_analysis):

    tasks = []

    for file_data in repository_analysis["files_analysis"]:

        file_name = file_data["file"]

        for function in file_data["functions"]:

            function_name = function["name"]

            task = {
                "title": f"Review {function_name} function",
                "description": (
                    f"Inspect the {function_name} function "
                    f"in {file_name} for possible bugs, "
                    "missing validation and code-quality issues."
                ),
                "target_file": file_name,
                "target_function": function_name,
                "difficulty": "Medium",
                "task_type": "Code Review",
                "acceptance_criteria": [
                    "Inspect the function for possible bugs",
                    "Check input validation and error handling",
                    "Identify potential edge cases",
                    "Add tests for identified issues",
                    "Verify that existing functionality works"
                ]
            }

            tasks.append(task)

    return {
        "total_tasks": len(tasks),
        "tasks": tasks
    }



def detect_code_problems(file_path: str):

    import ast
    from pathlib import Path

    path = Path(file_path)

    if not path.exists() or not path.is_file():
        raise ValueError("Invalid file path")

    if path.suffix.lower() != ".py":
        raise ValueError("Only Python files are supported")

    try:
        source_code = path.read_text(encoding="utf-8")
        tree = ast.parse(source_code)

    except (SyntaxError, UnicodeDecodeError) as error:
        raise ValueError(f"Could not analyze file: {error}")

    problems = []

    for node in ast.walk(tree):

        if isinstance(node, ast.BinOp):

            if isinstance(node.op, (ast.Div, ast.FloorDiv)):

                # Ignore Path joining operations
                if (
                    isinstance(node.left, ast.Call)
                    and isinstance(node.left.func, ast.Name)
                    and node.left.func.id == "Path"
                ):
                    continue

                problems.append({
                    "type": "Potential Division Risk",
                    "line": node.lineno,
                    "description": (
                        "Check whether the denominator "
                        "can be zero"
                    )
                })

    for line_number, line in enumerate(
        source_code.splitlines(), start=1
    ):
       

        if line.strip().upper().startswith("# TODO"):

            problems.append({
                "type": "Unfinished Work",
                "line": line_number,
                "description": "TODO comment found"
            })

    return {
        "file": path.name,
        "total_problems": len(problems),
        "problems": problems
    }

def generate_problem_tasks(problem_result):

    tasks = []

    for problem in problem_result["problems"]:

        problem_type = problem["type"]
        line_number = problem["line"]
        description = problem["description"]

        if problem_type == "Potential Division Risk":

            task = {
                "title": "Handle Division by Zero",
                "description": (
                    "Inspect the division operation and "
                    "add validation to prevent division by zero."
                ),
                "target_file": problem_result["file"],
                "target_line": line_number,
                "difficulty": "Medium",
                "task_type": "Bug Fix",
                "acceptance_criteria": [
                    "Inspect the division operation",
                    "Check whether the denominator can be zero",
                    "Handle division by zero safely",
                    "Add suitable test cases",
                    "Verify existing functionality"
                ]
            }

        elif problem_type == "Unfinished Work":

            task = {
                "title": "Complete Unfinished Code",
                "description": description,
                "target_file": problem_result["file"],
                "target_line": line_number,
                "difficulty": "Easy",
                "task_type": "Code Improvement",
                "acceptance_criteria": [
                    "Understand the unfinished work",
                    "Complete the required implementation",
                    "Add suitable test cases",
                    "Verify existing functionality"
                ]
            }

        else:
            continue

        tasks.append(task)

    return {
        "total_tasks": len(tasks),
        "tasks": tasks
    }
# TODO: Add input validation
