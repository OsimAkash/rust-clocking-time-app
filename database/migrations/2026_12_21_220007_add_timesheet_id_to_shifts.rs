use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("shifts", |table| {
            table.foreign_id("timesheet_id").nullable().references("timesheets").null_on_delete();
        })
        .await
}
