use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};

use crate::models::{Project, Shift, User};

#[laravel::auth::page(home)]
pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let start_of_day = laravel::now().start_of_day()?.timestamp();

    let shifts = Shift::query()
        .filter(Shift::user_id.eq(user.id) & Shift::clocked_in_at.ge(start_of_day))
        .order_by(Shift::clocked_in_at.desc())
        .get()
        .await?;
    let projects = Project::query()
        .with(Project::tasks)
        .filter(Project::owner_id.eq(user.id))
        .order_by(Project::name.asc())
        .get()
        .await?;

    let active_shift = shifts
        .iter()
        .find(|shift| shift.active_timer_owner_id.is_some())
        .cloned();

    let completed_seconds: i64 = shifts
        .iter()
        .filter_map(|shift| shift.clocked_out_at.map(|ended| shift.elapsed_seconds(ended)))
        .sum();

    Ok(inertia::render(
        "Shifts/Index",
        props! {
            shifts,
            active_shift,
            completed_seconds,
            projects,
        },
    ))
}
