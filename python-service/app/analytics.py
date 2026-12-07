
from datetime import datetime, timezone
from statistics import mean


def calculate_analytics(payload):
    now = datetime.now(timezone.utc)

    all_tasks = [
        task
        for project in payload.projects
        for task in project.tasks
    ]

    total_tasks = len(all_tasks)

    completed_tasks = [
        task for task in all_tasks
        if task.status == "COMPLETED"
    ]

    overdue_tasks = [
        task for task in all_tasks
        if (
            task.status != "COMPLETED"
            and task.due_date is not None
            and task.due_date < now
        )
    ]

    # Calculate workload for each assignee
    workload = {}

    for task in all_tasks:
        workload[task.assignee_id] = (
            workload.get(task.assignee_id, 0) + 1
        )

    # Calculate average cycle time in days
    cycle_times = []

    for task in completed_tasks:
        if task.completed_at is not None:
            duration = (
                task.completed_at - task.created_at
            ).total_seconds() / 86400

            cycle_times.append(max(duration, 0))

    average_cycle_time = (
        round(mean(cycle_times), 2)
        if cycle_times else 0
    )

    # Calculate individual project health
    project_health = []

    for project in payload.projects:
        tasks = project.tasks
        project_total = len(tasks)

        completed = sum(
            1 for task in tasks
            if task.status == "COMPLETED"
        )

        overdue = sum(
            1 for task in tasks
            if (
                task.status != "COMPLETED"
                and task.due_date is not None
                and task.due_date < now
            )
        )

        completion_rate = (
            round((completed / project_total) * 100, 2)
            if project_total else 0
        )

        if overdue > 0:
            health = "AT_RISK"
        elif completion_rate >= 75:
            health = "HEALTHY"
        else:
            health = "ON_TRACK"

        project_health.append({
            "project_id": project.id,
            "project_name": project.name,
            "total_tasks": project_total,
            "completed_tasks": completed,
            "overdue_tasks": overdue,
            "completion_rate": completion_rate,
            "health": health
        })

    delivery_rate = (
        round((len(completed_tasks) / total_tasks) * 100, 2)
        if total_tasks else 0
    )

    return {
        "organization_id": payload.organization_id,
        "summary": {
            "total_projects": len(payload.projects),
            "total_tasks": total_tasks,
            "completed_tasks": len(completed_tasks),
            "overdue_tasks": len(overdue_tasks),
            "delivery_rate": delivery_rate,
            "average_cycle_time_days": average_cycle_time
        },
        "workload": [
            {
                "assignee_id": user_id,
                "assigned_tasks": count
            }
            for user_id, count in sorted(workload.items())
        ],
        "project_health": project_health
    }
