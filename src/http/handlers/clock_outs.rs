use laravel::model::update;
use laravel::prelude::*;

use crate::models::Shift;

pub async fn store() -> laravel::Result<Redirect> {
    if let Some(mut shift) = Shift::query()
        .filter(Shift::clocked_out_at.is_null())
        .first()
        .await?
    {
        update!(shift {
            clocked_out_at: laravel::now().timestamp(),
        })
        .await?;
    }

    Ok(Redirect::to("/"))
}
