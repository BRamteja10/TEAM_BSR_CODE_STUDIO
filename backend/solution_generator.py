
def generate_reference_solution(problem):

    problem_type = problem.get("type")

    if problem_type == "Potential Division Risk":

        return {
            "success": True,
            "problem": problem_type,
            "language": "Python",
            "reference_solution": (
                "def divide(a, b):\n"
                "    if b == 0:\n"
                "        raise ValueError('Cannot divide by zero')\n"
                "    return a / b"
            ),
            "explanation": (
                "Checks whether the denominator is zero "
                "before performing division."
            )
        }

    elif problem_type == "Unfinished Work":

        return {
            "success": True,
            "problem": problem_type,
            "language": "Python",
            "reference_solution": (
                "# Complete the unfinished implementation "
                "based on the TODO requirement."
            ),
            "explanation": (
                "This is a placeholder. The exact solution "
                "depends on the requirement described by the TODO."
            )
        }

    else:

        return {
            "success": False,
            "problem": problem_type,
            "reference_solution": None,
            "explanation": "No reference solution available for this problem type."
        }
