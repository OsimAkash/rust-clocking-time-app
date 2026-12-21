use laravel::model::update;
use laravel::prelude::*;

use crate::models::{Shift, User};

pub async fn store(Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    if let Some(mut shift) = Shift::query()
        .filter(Shift::active_timer_owner_id.eq(user.id) & Shift::status.eq("running"))
        .first()
        .await?
    {
        update!(shift {
            status: "paused",
            paused_at: Some(laravel::now().timestamp()),
        })
        .await?;
    }

    Ok(Redirect::to("/"))
}
