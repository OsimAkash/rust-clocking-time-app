use laravel::prelude::*;

use crate::models::{ActivityLog, User};

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<laravel::inertia::Page> {
    let logs = if user.is_admin() {
        ActivityLog::query()
            .order_by(ActivityLog::created_at.desc())
            .limit(100)
            .get()
            .await?
    } else {
        ActivityLog::query()
            .filter(ActivityLog::user_id.eq(user.id))
            .order_by(ActivityLog::created_at.desc())
            .limit(100)
            .get()
            .await?
    };

    Ok(laravel::inertia::render(
        "Activity/Index",
        laravel::inertia::props! { logs },
    ))
}
