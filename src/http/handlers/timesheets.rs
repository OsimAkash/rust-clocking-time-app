use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{ActivityLog, Notification, Shift, Timesheet, TimesheetApproval, TimesheetPolicy, User};

#[laravel::input]
#[validate(authenticated)]
pub struct ReviewTimesheet {
    #[validate(one_of(["approved", "rejected"]))]
    action: String,
    comments: Option<String>,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<laravel::inertia::Page> {
    let timesheets = if user.is_admin() || user.is_manager() {
        Timesheet::query()
            .filter(Timesheet::status.eq("pending"))
            .order_by(Timesheet::submitted_at.desc())
            .get()
            .await?
    } else {
        Timesheet::query()
            .filter(Timesheet::user_id.eq(user.id))
            .order_by(Timesheet::period_start.desc())
            .get()
            .await?
    };

    let unsubmitted_entries = Shift::query()
        .filter(Shift::user_id.eq(user.id) & Shift::clocked_out_at.is_not_null() & Shift::timesheet_id.is_null())
        .order_by(Shift::clocked_in_at.asc())
        .get()
        .await?;

    Ok(laravel::inertia::render(
        "Timesheets/Index",
        laravel::inertia::props! {
            timesheets,
            unsubmitted_entries,
            can_review => user.is_admin() || user.is_manager(),
        },
    ))
}

pub async fn store(Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    let entries = Shift::query()
        .filter(Shift::user_id.eq(user.id) & Shift::clocked_out_at.is_not_null() & Shift::timesheet_id.is_null())
        .order_by(Shift::clocked_in_at.asc())
        .get()
        .await?;

    let Some(first) = entries.first() else {
        laravel::validation::invalid!(entries => "No completed time entries are ready to submit.");
    };
    let Some(last) = entries.last() else {
        laravel::validation::invalid!(entries => "No completed time entries are ready to submit.");
    };

    let period_start = first.clocked_in_at;
    let period_end = last.clocked_out_at.unwrap_or(period_start);
    let submitted_at = laravel::now().timestamp();

    laravel::db::transaction(async |_| {
        let timesheet = create!(Timesheet {
            user_id: user.id,
            period_start,
            period_end,
            submitted_at: Some(submitted_at),
            status: "pending",
        })
        .await?;

        for mut entry in entries {
            update!(entry {
                timesheet_id: Some(timesheet.id),
                submitted_at: Some(submitted_at),
            })
            .await?;
        }

        create!(ActivityLog {
            user_id: Some(user.id),
            action: "timesheet_submitted",
            subject_type: "timesheet",
            subject_id: Some(timesheet.id),
            description: Some("Submitted completed time entries for review."),
        })
        .await?;

        Ok(())
    })
    .await?;

    Ok(Redirect::to("/timesheets"))
}

pub async fn update(
    timesheet: Timesheet,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<ReviewTimesheet>,
) -> laravel::Result<Redirect> {
    user.authorize(TimesheetPolicy::review, &timesheet).await?;

    let reviewed_at = laravel::now().timestamp();
    let action = form.action;
    let timesheet_id = timesheet.id;
    let employee_id = timesheet.user_id;
    let notification_title = if action == "approved" {
        "Timesheet approved"
    } else {
        "Timesheet rejected"
    };

    laravel::db::transaction(async |_| {
        let mut timesheet = timesheet;
        update!(timesheet {
            status: action.clone(),
            reviewed_at: Some(reviewed_at),
            reviewed_by: Some(user.id),
        })
        .await?;

        create!(TimesheetApproval {
            timesheet_id,
            manager_id: user.id,
            action: action.clone(),
            comments: form.comments,
        })
        .await?;

        create!(Notification {
            user_id: employee_id,
            title: notification_title,
            message: format!("Your timesheet #{timesheet_id} was {action}."),
        })
        .await?;

        create!(ActivityLog {
            user_id: Some(user.id),
            action: format!("timesheet_{action}"),
            subject_type: "timesheet",
            subject_id: Some(timesheet_id),
            description: None::<String>,
        })
        .await?;

        Ok(())
    })
    .await?;

    Ok(Redirect::to("/timesheets"))
}
