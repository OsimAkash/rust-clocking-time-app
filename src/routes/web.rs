use laravel::prelude::*;

use laravel::auth::{Authenticate, RedirectIfAuthenticated};

use crate::http::handlers::{
    activity_logs, auth, clock_ins, clock_outs, clock_pauses, clock_resumes, notifications, projects, reports, shifts,
    tasks, timesheets,
};

pub fn routes(route: &mut Router) {
    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::login_page);
        route.post("/login", auth::login);
        route.get("/register", auth::register_page);
        route.post("/register", auth::register);
    });

    route.middleware(Authenticate).group(|route| {
        route.get("/", shifts::index);
        route.get("/projects", projects::index);
        route.post("/projects", projects::store);
        route.post("/projects/{project}/tasks", projects::store_task);
        route.patch("/tasks/{task}", tasks::update);
        route.delete("/tasks/{task}", tasks::destroy);
        route.get("/timesheets", timesheets::index);
        route.post("/timesheets", timesheets::store);
        route.patch("/timesheets/{timesheet}", timesheets::update);
        route.get("/reports", reports::index);
        route.get("/notifications", notifications::index);
        route.patch("/notifications/{notification}", notifications::update);
        route.get("/activity", activity_logs::index);
        route.post("/clock-ins", clock_ins::store);
        route.post("/clock-outs", clock_outs::store);
        route.post("/clock-pauses", clock_pauses::store);
        route.post("/clock-resumes", clock_resumes::store);
        route.post("/logout", auth::logout);
    });

    route.fallback(async || laravel::abort(404));
}
