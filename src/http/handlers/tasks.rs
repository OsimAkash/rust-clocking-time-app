use laravel::model::update;
use laravel::prelude::*;

use crate::models::{Project, ProjectPolicy, Task, User};

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateTask {
    #[validate(one_of(["todo", "in_progress", "done"]))]
    status: String,
}

pub async fn update(
    mut task: Task,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<UpdateTask>,
) -> laravel::Result<Redirect> {
    let project = Project::find_or_fail(task.project_id).await?;
    user.authorize(ProjectPolicy::manage, &project).await?;

    update!(task { status: form.status }).await?;

    Ok(Redirect::to("/projects"))
}

pub async fn destroy(task: Task, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    let project = Project::find_or_fail(task.project_id).await?;
    user.authorize(ProjectPolicy::manage, &project).await?;
    task.delete().await?;

    Ok(Redirect::to("/projects"))
}
