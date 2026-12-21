use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_redirected_to_sign_in(app: Application) {
    app.get("/").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn users_can_register_and_are_signed_in(app: Application) -> laravel::Result<()> {
    let response = app
        .post("/register")
        .form([
            ("name", "Taylor"),
            ("email", "taylor@example.com"),
            ("password", "password123"),
            ("password_confirmation", "password123"),
        ])
        .await;

    let user = User::query()
        .filter(User::email.eq("taylor@example.com"))
        .first_or_fail()
        .await?;

    assert_eq!(user.role, "employee");
    response.assert_redirect_to("/").assert_authenticated_as(&user);

    Ok(())
}

#[laravel::test]
async fn users_can_sign_in_and_sign_out(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "password")])
        .await
        .assert_redirect_to("/")
        .assert_authenticated_as(&user);

    app.post("/logout").await.assert_redirect_to("/login").assert_guest();

    Ok(())
}
