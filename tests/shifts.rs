use app::models::Shift;
use laravel::testing::prelude::*;

#[laravel::test]
async fn the_clock_page_renders(app: Application) {
    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Shifts/Index")
        .equals("completed_seconds", 0);
}

#[laravel::test]
async fn clocking_in_and_out_records_a_shift(app: Application) -> laravel::Result<()> {
    app.post("/clock-ins").await.assert_redirect_to("/");

    assert_eq!(
        Shift::query()
            .filter(Shift::clocked_out_at.is_null())
            .count()
            .await?,
        1
    );

    app.travel(2.hours());

    app.post("/clock-outs").await.assert_redirect_to("/");

    assert_eq!(
        Shift::query()
            .filter(Shift::clocked_out_at.is_null())
            .count()
            .await?,
        0
    );

    app.get("/")
        .await
        .assert_inertia()
        .equals("completed_seconds", 7200);

    Ok(())
}

#[laravel::test]
async fn clocking_in_twice_keeps_one_active_shift(app: Application) -> laravel::Result<()> {
    app.post("/clock-ins").await.assert_redirect_to("/");
    app.post("/clock-ins").await.assert_redirect_to("/");

    assert_eq!(Shift::query().count().await?, 1);

    Ok(())
}

#[laravel::test]
async fn clocking_out_without_an_active_shift_is_harmless(app: Application) -> laravel::Result<()> {
    app.post("/clock-outs").await.assert_redirect_to("/");

    assert_eq!(Shift::query().count().await?, 0);

    Ok(())
}
