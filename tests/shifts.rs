use app::models::{Shift, User};
use laravel::testing::prelude::*;

#[laravel::test]
async fn the_clock_page_renders(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Shifts/Index")
        .equals("completed_seconds", 0);

    Ok(())
}

#[laravel::test]
async fn clocking_in_and_out_records_a_shift(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/clock-ins").acting_as(&user).await.assert_redirect_to("/");

    assert_eq!(Shift::query().filter(Shift::clocked_out_at.is_null()).count().await?, 1);

    app.travel(2.hours());

    app.post("/clock-outs").acting_as(&user).await.assert_redirect_to("/");

    assert_eq!(Shift::query().filter(Shift::clocked_out_at.is_null()).count().await?, 0);

    app.get("/")
        .acting_as(&user)
        .await
        .assert_inertia()
        .equals("completed_seconds", 7200);

    Ok(())
}

#[laravel::test]
async fn clocking_in_twice_keeps_one_active_shift(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/clock-ins").acting_as(&user).await.assert_redirect_to("/");
    app.post("/clock-ins").acting_as(&user).await.assert_redirect_to("/");

    assert_eq!(Shift::query().count().await?, 1);

    Ok(())
}

#[laravel::test]
async fn clocking_out_without_an_active_shift_is_harmless(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/clock-outs").acting_as(&user).await.assert_redirect_to("/");

    assert_eq!(Shift::query().count().await?, 0);

    Ok(())
}

#[laravel::test]
async fn paused_time_is_not_counted_and_the_timer_can_resume(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/clock-ins").acting_as(&user).await.assert_redirect_to("/");
    app.post("/clock-pauses").acting_as(&user).await.assert_redirect_to("/");

    app.travel(1.hours());

    app.post("/clock-resumes")
        .acting_as(&user)
        .await
        .assert_redirect_to("/");
    app.travel(30.minutes());
    app.post("/clock-outs").acting_as(&user).await.assert_redirect_to("/");

    let shift = Shift::query()
        .filter(Shift::user_id.eq(user.id))
        .first_or_fail()
        .await?;

    assert_eq!(shift.paused_seconds, 3600);
    assert_eq!(shift.status, "completed");
    assert_eq!(
        shift.elapsed_seconds(shift.clocked_out_at.expect("clock-out stores an end time")),
        1800
    );

    Ok(())
}
