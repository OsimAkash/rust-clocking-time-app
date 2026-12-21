use laravel::auth::policy;
use laravel::model::model;
use laravel::time::Timestamp;

use crate::models::User;

#[model]
pub struct Timesheet {
    pub id: u64,
    pub user_id: u64,
    pub period_start: Timestamp,
    pub period_end: Timestamp,
    pub submitted_at: Option<Timestamp>,
    pub reviewed_at: Option<Timestamp>,
    pub reviewed_by: Option<u64>,
    #[default]
    pub status: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

pub struct TimesheetPolicy;

#[policy]
impl TimesheetPolicy {
    pub fn review(user: &User, _: &Timesheet) -> bool {
        user.is_admin() || user.is_manager()
    }
}
