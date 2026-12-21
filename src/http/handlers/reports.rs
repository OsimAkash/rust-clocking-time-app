use laravel::prelude::*;

use crate::models::{Shift, User};

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<laravel::inertia::Page> {
    let start = laravel::now().minus(7.days()).start_of_day()?.timestamp();
    let entries = Shift::query()
        .filter(Shift::user_id.eq(user.id) & Shift::clocked_in_at.ge(start))
        .order_by(Shift::clocked_in_at.asc())
        .get()
        .await?;

    let total_seconds: i64 = entries
        .iter()
        .filter_map(|entry| entry.clocked_out_at.map(|ended_at| entry.elapsed_seconds(ended_at)))
        .sum();
    let billable_seconds: i64 = entries
        .iter()
        .filter(|entry| entry.billable)
        .filter_map(|entry| entry.clocked_out_at.map(|ended_at| entry.elapsed_seconds(ended_at)))
        .sum();

    Ok(laravel::inertia::render(
        "Reports/Index",
        laravel::inertia::props! {
            entries,
            total_seconds,
            billable_seconds,
        },
    ))
}
