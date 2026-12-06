
def validate_division_tests():

    def divide(a, b):
        if b == 0:
            raise ValueError("Cannot divide by zero")
        return a / b

    test_cases = [
        {
            "name": "Normal division",
            "input": (10, 2),
            "expected": 5
        },
        {
            "name": "Division by zero",
            "input": (10, 0),
            "expected": "ValueError"
        },
        {
            "name": "Zero numerator",
            "input": (0, 5),
            "expected": 0
        }
    ]

    results = []

    for test in test_cases:

        try:
            actual = divide(*test["input"])
            passed = actual == test["expected"]

        except ValueError:
            actual = "ValueError"
            passed = actual == test["expected"]

        results.append({
            "test_name": test["name"],
            "expected": test["expected"],
            "actual": actual,
            "status": "PASS" if passed else "FAIL"
        })

    passed_count = sum(
        1 for result in results
        if result["status"] == "PASS"
    )

    return {
        "total_tests": len(results),
        "passed": passed_count,
        "failed": len(results) - passed_count,
        "results": results
    }
