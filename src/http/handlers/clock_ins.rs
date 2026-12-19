use laravel::model::create;
use laravel::prelude::*;

use crate::models::Shift;

pub async fn store() -> laravel::Result<Redirect> {
    let active = Shift::query()
        .filter(Shift::clocked_out_at.is_null())
        .first()
        .await?;

    if active.is_none() {
        create!(Shift {
            clocked_in_at: laravel::now().timestamp(),
        })
        .await?;
    }

    Ok(Redirect::to("/"))
}
