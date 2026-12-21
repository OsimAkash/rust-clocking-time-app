use laravel::model::update;
use laravel::prelude::*;

use crate::models::{Shift, User};

pub async fn store(Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    if let Some(mut shift) = Shift::query()
        .filter(Shift::active_timer_owner_id.eq(user.id) & Shift::status.eq("paused"))
        .first()
        .await?
    {
        let now = laravel::now().timestamp();
        let paused_seconds = shift.paused_seconds
            + shift
                .paused_at
                .map(|paused_at| paused_at.diff_in_seconds(&now))
                .unwrap_or_default();

        update!(shift {
            status: "running",
            paused_at: None::<laravel::time::Timestamp>,
            paused_seconds,
        })
        .await?;
    }

    Ok(Redirect::to("/"))
}
