use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::time::Dates;

use crate::models::Shift;

pub async fn index() -> laravel::Result<Page> {
    let start_of_day = laravel::now().start_of_day()?.timestamp();

    let shifts = Shift::query()
        .filter(Shift::clocked_in_at.ge(start_of_day))
        .order_by(Shift::clocked_in_at.desc())
        .get()
        .await?;

    let active_shift = shifts
        .iter()
        .find(|shift| shift.clocked_out_at.is_none())
        .cloned();

    let completed_seconds: i64 = shifts
        .iter()
        .filter_map(|shift| {
            shift
                .clocked_out_at
                .map(|ended| shift.elapsed_seconds(ended))
        })
        .sum();

    Ok(inertia::render(
        "Shifts/Index",
        props! {
            shifts,
            active_shift,
            completed_seconds,
        },
    ))
}
