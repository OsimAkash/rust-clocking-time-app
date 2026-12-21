use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("timesheets", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.timestamp("period_start");
            table.timestamp("period_end");
            table.timestamp("submitted_at").nullable();
            table.timestamp("reviewed_at").nullable();
            table.foreign_id("reviewed_by").nullable().references("users").null_on_delete();
            table.string("status").default("pending");
            table.timestamps();

            table.index(["user_id", "status"]);
        })
        .await
}
