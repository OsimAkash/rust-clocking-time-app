use laravel::model::model;
use laravel::time::{Dates, Timestamp};

#[model]
pub struct Shift {
    pub id: u64,
    pub user_id: Option<u64>,
    pub active_timer_owner_id: Option<u64>,
    pub project_id: Option<u64>,
    pub task_id: Option<u64>,
    pub timesheet_id: Option<u64>,
    pub clocked_in_at: Timestamp,
    pub clocked_out_at: Option<Timestamp>,
    pub paused_at: Option<Timestamp>,
    #[default]
    pub paused_seconds: i64,
    pub description: Option<String>,
    #[default]
    pub billable: bool,
    #[default]
    pub status: String,
    #[default]
    pub source: String,
    pub submitted_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl Shift {
    pub fn elapsed_seconds(&self, now: Timestamp) -> i64 {
        let pause_seconds = self.paused_seconds
            + self
                .paused_at
                .map(|paused_at| paused_at.diff_in_seconds(&now))
                .unwrap_or_default();

        (self.clocked_in_at.diff_in_seconds(&now) - pause_seconds).max(0)
    }
}
