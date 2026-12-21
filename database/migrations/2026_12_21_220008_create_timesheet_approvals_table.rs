use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("timesheet_approvals", |table| {
            table.id();
            table.foreign_id("timesheet_id").constrained().cascade_on_delete();
            table.foreign_id("manager_id").references("users").cascade_on_delete();
            table.string("action");
            table.text("comments").nullable();
            table.timestamps();

            table.index(["timesheet_id", "created_at"]);
        })
        .await
}
