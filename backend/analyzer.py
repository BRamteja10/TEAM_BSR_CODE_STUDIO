
import ast
from pathlib import Path


def analyze_python_file(file_path: str):

    path = Path(file_path)

    if not path.exists() or path.suffix.lower() != ".py":
        raise ValueError("Invalid Python file")

    try:
        source_code = path.read_text(encoding="utf-8")
        tree = ast.parse(source_code)

    except (SyntaxError, UnicodeDecodeError) as error:
        raise ValueError(f"Could not analyze Python file: {error}")

    functions = []
    classes = []

    for node in ast.walk(tree):

        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            functions.append({
                "name": node.name,
                "line": node.lineno
            })

        elif isinstance(node, ast.ClassDef):
            classes.append({
                "name": node.name,
                "line": node.lineno
            })

    return {
        "file": path.name,
        "total_functions": len(functions),
        "total_classes": len(classes),
        "functions": functions,
        "classes": classes
    }

import os


def analyze_repository(folder_path: str):

    root = Path(folder_path)

    if not root.exists() or not root.is_dir():
        raise ValueError("Invalid repository folder")

    results = []

    ignored_dirs = {
        ".git",
        ".venv",
        "venv",
        "__pycache__",
        "node_modules",
        "dist",
        "build"
    }

    for current_root, dirs, filenames in os.walk(root):

        dirs[:] = [
            directory for directory in dirs
            if directory not in ignored_dirs
        ]

        for filename in filenames:

            if filename.endswith(".py"):

                file_path = Path(current_root) / filename

                try:
                    result = analyze_python_file(str(file_path))
                    result["file"] = str(file_path.relative_to(root))
                    results.append(result)

                except ValueError:
                    continue

    return {
        "repository": root.name,
        "total_python_files": len(results),
        "files_analysis": results
    }
