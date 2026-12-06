
def review_task(task, decision, reviewer="Human Reviewer", comments=""):

    if decision not in ["approved", "rejected"]:
        return {
            "success": False,
            "message": "Decision must be approved or rejected"
        }

    return {
        "success": True,
        "task_title": task.get("title", "Untitled Task"),
        "review_status": decision,
        "reviewer": reviewer,
        "comments": comments
    }
