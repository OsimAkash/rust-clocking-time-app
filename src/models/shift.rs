use laravel::model::model;
use laravel::time::{Dates, Timestamp};

#[model]
pub struct Shift {
    pub id: u64,
    pub clocked_in_at: Timestamp,
    pub clocked_out_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl Shift {
    pub fn elapsed_seconds(&self, now: Timestamp) -> i64 {
        now.diff_in_seconds(&self.clocked_in_at)
    }
}
