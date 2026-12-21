use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct TimesheetApproval {
    pub id: u64,
    pub timesheet_id: u64,
    pub manager_id: u64,
    pub action: String,
    pub comments: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
