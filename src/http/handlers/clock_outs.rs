use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{ActivityLog, Shift, User};

pub async fn store(Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    if let Some(mut shift) = Shift::query()
        .filter(Shift::active_timer_owner_id.eq(user.id))
        .first()
        .await?
    {
        let shift_id = shift.id;
        let ended_at = laravel::now().timestamp();
        let paused_seconds = shift.paused_seconds
            + shift
                .paused_at
                .map(|paused_at| paused_at.diff_in_seconds(&ended_at))
                .unwrap_or_default();

        update!(shift {
            clocked_out_at: ended_at,
            active_timer_owner_id: None::<u64>,
            paused_at: None::<laravel::time::Timestamp>,
            paused_seconds,
            status: "completed",
        })
        .await?;

        create!(ActivityLog {
            user_id: Some(user.id),
            action: "timer_stopped",
            subject_type: "shift",
            subject_id: Some(shift_id),
            description: shift.description.clone(),
        })
        .await?;
    }

    Ok(Redirect::to("/"))
}
