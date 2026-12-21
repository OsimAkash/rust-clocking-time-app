use app::models::{Notification, Shift, Timesheet, TimesheetApproval, User};
use laravel::model::update;
use laravel::testing::prelude::*;

#[laravel::test]
async fn employees_can_submit_completed_time_entries(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    app.post("/clock-ins").acting_as(&user).await.assert_redirect_to("/");
    app.travel(90.minutes());
    app.post("/clock-outs").acting_as(&user).await.assert_redirect_to("/");

    app.post("/timesheets")
        .acting_as(&user)
        .await
        .assert_redirect_to("/timesheets");

    let timesheet = Timesheet::query().first_or_fail().await?;
    let shift = Shift::query().first_or_fail().await?;

    assert_eq!(timesheet.user_id, user.id);
    assert_eq!(timesheet.status, "pending");
    assert_eq!(shift.timesheet_id, Some(timesheet.id));

    Ok(())
}

#[laravel::test]
async fn managers_can_approve_submitted_timesheets(app: Application) -> laravel::Result<()> {
    let employee = User::factory().create().await?;
    let mut manager = User::factory().create().await?;
    update!(manager { role: "manager" }).await?;

    app.post("/clock-ins")
        .acting_as(&employee)
        .await
        .assert_redirect_to("/");
    app.travel(45.minutes());
    app.post("/clock-outs")
        .acting_as(&employee)
        .await
        .assert_redirect_to("/");
    app.post("/timesheets")
        .acting_as(&employee)
        .await
        .assert_redirect_to("/timesheets");

    let timesheet = Timesheet::query().first_or_fail().await?;
    app.patch(format!("/timesheets/{}", timesheet.id))
        .acting_as(&manager)
        .form([("action", "approved"), ("comments", "Looks good.")])
        .await
        .assert_redirect_to("/timesheets");

    let reviewed = Timesheet::find_or_fail(timesheet.id).await?;
    assert_eq!(reviewed.status, "approved");
    assert_eq!(TimesheetApproval::query().count().await?, 1);
    let notification = Notification::query().first_or_fail().await?;
    assert_eq!(notification.user_id, employee.id);
    assert_eq!(notification.title, "Timesheet approved");

    app.get("/notifications")
        .acting_as(&employee)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Notifications/Index")
        .has("notifications");

    Ok(())
}

#[laravel::test]
async fn employees_cannot_review_timesheets(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    app.post("/clock-ins").acting_as(&user).await.assert_redirect_to("/");
    app.travel(15.minutes());
    app.post("/clock-outs").acting_as(&user).await.assert_redirect_to("/");
    app.post("/timesheets")
        .acting_as(&user)
        .await
        .assert_redirect_to("/timesheets");

    let timesheet = Timesheet::query().first_or_fail().await?;
    app.patch(format!("/timesheets/{}", timesheet.id))
        .acting_as(&user)
        .form([("action", "approved")])
        .await
        .assert_forbidden();

    Ok(())
}
