use app::models::{Project, Task, User};
use laravel::testing::prelude::*;

#[laravel::test]
async fn project_owners_can_create_projects_and_tasks(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/projects")
        .acting_as(&user)
        .form([
            ("name", "Website refresh"),
            ("description", "Launch the new company site."),
            ("budget", "25000.00"),
            ("estimated_minutes", "600"),
        ])
        .await
        .assert_redirect_to("/projects");

    let project = Project::query()
        .filter(Project::name.eq("Website refresh"))
        .first_or_fail()
        .await?;

    assert_eq!(project.owner_id, user.id);
    assert_eq!(project.budget.to_string(), "25000");

    app.post(format!("/projects/{}/tasks", project.id))
        .acting_as(&user)
        .form([
            ("title", "Build landing page"),
            ("priority", "high"),
            ("estimated_minutes", "180"),
        ])
        .await
        .assert_redirect_to("/projects");

    let task = Task::query()
        .filter(Task::project_id.eq(project.id))
        .first_or_fail()
        .await?;

    assert_eq!(task.title, "Build landing page");
    assert_eq!(task.status, "todo");

    Ok(())
}

#[laravel::test]
async fn users_cannot_change_another_owners_task(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let other_user = User::factory().create().await?;

    app.post("/projects")
        .acting_as(&owner)
        .form([
            ("name", "Private project"),
            ("budget", "0.00"),
            ("estimated_minutes", "0"),
        ])
        .await
        .assert_redirect_to("/projects");
    let project = Project::query().first_or_fail().await?;

    app.post(format!("/projects/{}/tasks", project.id))
        .acting_as(&owner)
        .form([
            ("title", "Private task"),
            ("priority", "medium"),
            ("estimated_minutes", "0"),
        ])
        .await
        .assert_redirect_to("/projects");
    let task = Task::query().first_or_fail().await?;

    app.patch(format!("/tasks/{}", task.id))
        .acting_as(&other_user)
        .form([("status", "done")])
        .await
        .assert_forbidden();

    Ok(())
}
