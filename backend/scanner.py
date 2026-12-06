
import os
from pathlib import Path

IGNORED_DIRS = {
    ".git",
    ".venv",
    "venv",
    "__pycache__",
    "node_modules",
    "dist",
    "build"
}

LANGUAGES = {
    ".py": "Python",
    ".js": "JavaScript",
    ".ts": "TypeScript",
    ".jsx": "React JSX",
    ".tsx": "React TypeScript",
    ".java": "Java",
    ".cpp": "C++",
    ".c": "C",
    ".html": "HTML",
    ".css": "CSS",
    ".sql": "SQL"
}

DEPENDENCY_FILES = {
    "requirements.txt",
    "pyproject.toml",
    "package.json",
    "package-lock.json",
    "pom.xml",
    "build.gradle",
    "cargo.toml",
    "go.mod"
}


def scan_repository(folder_path: str):

    root = Path(folder_path)

    if not root.exists() or not root.is_dir():
        raise ValueError("Invalid repository folder")

    files = []
    folders = []
    language_counts = {}
    test_files = []
    dependency_files = []

    for current_root, dirs, filenames in os.walk(root):

        dirs[:] = [
            d for d in dirs
            if d not in IGNORED_DIRS
        ]

        current_path = Path(current_root)

        for directory in dirs:
            folder_path_obj = current_path / directory
            folders.append(
                str(folder_path_obj.relative_to(root))
            )

        for filename in filenames:

            file_path = current_path / filename
            relative_path = file_path.relative_to(root)
            relative_name = str(relative_path)

            files.append(relative_name)

            extension = file_path.suffix.lower()

            if extension in LANGUAGES:
                language = LANGUAGES[extension]
                language_counts[language] = (
                    language_counts.get(language, 0) + 1
                )

            if (
                "test" in filename.lower()
                or "tests" in relative_path.parts
            ):
                test_files.append(relative_name)

            if filename.lower() in DEPENDENCY_FILES:
                dependency_files.append(relative_name)

    return {
        "repository": root.name,
        "total_files": len(files),
        "total_folders": len(folders),
        "languages": language_counts,
        "folders": folders,
        "test_files": test_files,
        "dependency_files": dependency_files,
        "files": files
    }
