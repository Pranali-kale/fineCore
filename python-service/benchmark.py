
import time
from datetime import datetime, timedelta, timezone

from app.schemas import AnalyticsRequest
from app.analytics import calculate_analytics


def run_benchmark():
    now = datetime.now(timezone.utc)

    tasks = []

    for index in range(5000):
        tasks.append({
            "id": f"task-{index}",
            "assignee_id": f"user-{index % 50}",
            "status": (
                "COMPLETED"
                if index % 3 == 0
                else "IN_PROGRESS"
            ),
            "created_at": (
                now - timedelta(days=5)
            ).isoformat(),
            "due_date": (
                now + timedelta(days=2)
            ).isoformat(),
            "completed_at": (
                (now - timedelta(days=1)).isoformat()
                if index % 3 == 0
                else None
            )
        })

    payload = AnalyticsRequest(
        organization_id="benchmark-org",
        projects=[
            {
                "id": "benchmark-project",
                "name": "Benchmark Project",
                "tasks": tasks
            }
        ]
    )

    start = time.perf_counter()

    result = calculate_analytics(payload)

    elapsed = time.perf_counter() - start

    assert result["summary"]["total_tasks"] == 5000

    print("Benchmark completed")
    print("Tasks processed:", result["summary"]["total_tasks"])
    print("Execution time:", round(elapsed, 4), "seconds")
    print("Correctness check: PASSED")


if __name__ == "__main__":
    run_benchmark()
