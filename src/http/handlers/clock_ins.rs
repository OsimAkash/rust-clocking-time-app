use laravel::model::create;
use laravel::prelude::*;

use crate::models::{ActivityLog, Project, ProjectPolicy, Shift, Task, User};

#[laravel::input]
#[validate(authenticated)]
pub struct ClockIn {
    #[validate(exists(Task::id))]
    task_id: Option<u64>,
    description: Option<String>,
}

pub async fn store(Authenticated(user): Authenticated<User>, Valid(form): Valid<ClockIn>) -> laravel::Result<Redirect> {
    let active = Shift::query()
        .filter(Shift::active_timer_owner_id.eq(user.id))
        .first()
        .await?;

    if active.is_none() {
        let (project_id, task_id) = if let Some(task_id) = form.task_id {
            let task = Task::find_or_fail(task_id).await?;
            let project = Project::find_or_fail(task.project_id).await?;
            user.authorize(ProjectPolicy::view, &project).await?;

            (Some(project.id), Some(task.id))
        } else {
            (None, None)
        };

        let shift = create!(Shift {
            user_id: Some(user.id),
            active_timer_owner_id: Some(user.id),
            project_id,
            task_id,
            clocked_in_at: laravel::now().timestamp(),
            description: form.description,
            status: "running",
        })
        .await?;

        create!(ActivityLog {
            user_id: Some(user.id),
            action: "timer_started",
            subject_type: "shift",
            subject_id: Some(shift.id),
            description: shift.description.clone(),
        })
        .await?;
    }

    Ok(Redirect::to("/"))
}
