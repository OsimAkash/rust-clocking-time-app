use laravel::model::update;
use laravel::prelude::*;

use crate::models::{Notification, User};

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<laravel::inertia::Page> {
    let notifications = Notification::query()
        .filter(Notification::user_id.eq(user.id))
        .order_by(Notification::created_at.desc())
        .get()
        .await?;

    Ok(laravel::inertia::render(
        "Notifications/Index",
        laravel::inertia::props! { notifications },
    ))
}

pub async fn update(notification: Notification, Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    if notification.user_id != user.id {
        return Err(laravel::abort(404));
    }

    let mut notification = notification;
    update!(notification {
        read_at: Some(laravel::now().timestamp()),
    })
    .await?;

    Ok(Redirect::to("/notifications"))
}
