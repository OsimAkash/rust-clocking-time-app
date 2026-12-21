use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("shifts", |table| {
            table
                .foreign_id("user_id")
                .nullable()
                .constrained()
                .null_on_delete();
            table
                .foreign_id("active_timer_owner_id")
                .nullable()
                .unique()
                .references("users")
                .null_on_delete();
        })
        .await
}
