
def generate_test_cases(problem):

    problem_type = problem.get("type")

    if problem_type == "Potential Division Risk":

        return {
            "success": True,
            "problem": problem_type,
            "language": "Python",
            "total_test_cases": 3,
            "test_cases": [
                {
                    "name": "Normal division",
                    "input": "divide(10, 2)",
                    "expected_output": "5"
                },
                {
                    "name": "Division by zero",
                    "input": "divide(10, 0)",
                    "expected_output": "ValueError"
                },
                {
                    "name": "Zero numerator",
                    "input": "divide(0, 5)",
                    "expected_output": "0"
                }
            ]
        }

    elif problem_type == "Unfinished Work":

        return {
            "success": True,
            "problem": problem_type,
            "language": "Python",
            "total_test_cases": 1,
            "test_cases": [
                {
                    "name": "Implementation check",
                    "input": "Depends on the TODO requirement",
                    "expected_output": "Expected behavior defined by the requirement"
                }
            ]
        }

    else:

        return {
            "success": False,
            "problem": problem_type,
            "total_test_cases": 0,
            "test_cases": []
        }
