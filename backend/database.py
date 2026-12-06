
import sqlite3
from pathlib import Path

DATABASE_PATH = Path(__file__).resolve().parent.parent / "tasks.db"


def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def create_tables():
    connection = get_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            difficulty TEXT,
            review_status TEXT DEFAULT 'pending'
        )
    """)

    connection.commit()
    connection.close()

    return {
        "success": True,
        "message": "Database tables created successfully"
    }


def save_task(task):

    if not isinstance(task, dict):
        raise ValueError("Task must be a dictionary")

    title = task.get("title")

    if not isinstance(title, str) or not title.strip():
        raise ValueError("Task title is required")

    connection = get_connection()

    cursor = connection.execute(
        """
        INSERT INTO tasks (title, description, difficulty)
        VALUES (?, ?, ?)
        """,
        (
            title.strip(),
            task.get("description", ""),
            task.get("difficulty", "Medium")
        )
    )

    connection.commit()
    task_id = cursor.lastrowid
    connection.close()

    return {
        "success": True,
        "message": "Task saved successfully",
        "task_id": task_id
    }


def get_all_tasks():

    connection = get_connection()

    cursor = connection.execute(
        "SELECT * FROM tasks ORDER BY id DESC"
    )

    tasks = [dict(row) for row in cursor.fetchall()]

    connection.close()

    return {
        "success": True,
        "total_tasks": len(tasks),
        "tasks": tasks
    }


def update_task_review(task_id, review_status):

    connection = get_connection()

    cursor = connection.execute(
        """
        UPDATE tasks
        SET review_status = ?
        WHERE id = ?
        """,
        (review_status, task_id)
    )

    connection.commit()
    updated = cursor.rowcount > 0
    connection.close()

    return {
        "success": updated,
        "message": (
            "Review status updated successfully"
            if updated else "Task not found"
        )
    }

def get_task_by_id(task_id):

    connection = get_connection()

    cursor = connection.execute(
        "SELECT * FROM tasks WHERE id = ?",
        (task_id,)
    )

    row = cursor.fetchone()

    connection.close()

    if row is None:
        return None

    return dict(row)
