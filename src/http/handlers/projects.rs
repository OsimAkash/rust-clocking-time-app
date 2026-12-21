use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::prelude::*;

use crate::models::{ActivityLog, Project, ProjectPolicy, Task, User};

#[laravel::input(fills = Project)]
#[validate(authenticated)]
pub struct StoreProject {
    #[validate(required, max_length(120))]
    name: String,
    description: Option<String>,
    deadline: Option<laravel::time::Timestamp>,
    #[validate(min_value(0))]
    budget: Decimal,
    #[validate(min_value(0))]
    estimated_minutes: i64,
}

#[laravel::input(fills = Task)]
#[validate(authenticated)]
pub struct StoreTask {
    #[validate(required, max_length(160))]
    title: String,
    description: Option<String>,
    #[validate(one_of(["low", "medium", "high"]))]
    priority: String,
    due_at: Option<laravel::time::Timestamp>,
    #[validate(min_value(0))]
    estimated_minutes: i64,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<laravel::inertia::Page> {
    let projects = Project::query()
        .with(Project::tasks)
        .filter(Project::owner_id.eq(user.id))
        .order_by(Project::created_at.desc())
        .get()
        .await?;

    Ok(laravel::inertia::render(
        "Projects/Index",
        laravel::inertia::props! { projects },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreProject>,
) -> laravel::Result<Redirect> {
    let project = create!(Project {
        owner_id: user.id,
        ..form
    })
    .await?;

    create!(ActivityLog {
        user_id: Some(user.id),
        action: "project_created",
        subject_type: "project",
        subject_id: Some(project.id),
        description: Some(project.name),
    })
    .await?;

    Ok(Redirect::to("/projects"))
}

pub async fn store_task(
    project: Project,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreTask>,
) -> laravel::Result<Redirect> {
    user.authorize(ProjectPolicy::manage, &project).await?;

    let task = create!(project.tasks() {
        created_by: user.id,
        ..form
    })
    .await?;

    create!(ActivityLog {
        user_id: Some(user.id),
        action: "task_created",
        subject_type: "task",
        subject_id: Some(task.id),
        description: Some(task.title),
    })
    .await?;

    Ok(Redirect::to("/projects"))
}
