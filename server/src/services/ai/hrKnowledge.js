/**
 * Application how-to guide given to the assistant. It describes ONLY features that exist in
 * this application. It deliberately contains no company HR policy (leave quotas, salary,
 * holidays...) because none has been provided, and the assistant must not invent one.
 */
export const APP_GUIDE = `
- Login: users sign in with their email and password. Admins land on the Admin Dashboard, employees on the Employee Dashboard.
- Apply for leave (employees): open "My Leaves" in the sidebar (or the "Apply for Leave" button on the dashboard), choose a leave type (Casual, Sick, Earned or Unpaid), pick start and end dates (start cannot be in the past) and enter a reason. Requests start as PENDING. Requests that overlap an existing pending or approved request are rejected.
- Track leave status (employees): "My Leaves" lists every request with its status (PENDING, APPROVED, REJECTED) and any admin remarks.
- Check attendance (employees): "My Attendance" shows today's status and full history with present/absent totals. Attendance is marked by an admin; employees cannot mark their own attendance.
- Approve or reject leave (admins): open "Leave Requests", filter by status, click "Review" on a PENDING request, choose Approve or Reject and optionally add remarks. A request can only be reviewed once.
- Mark attendance (admins): open "Attendance", choose a date (today or earlier), and click Present or Absent for each employee. Existing records can be updated; duplicates for the same day are prevented. Unmarked employees are shown separately and are not counted as absent.
- Manage employees (admins): open "Employees" to add, edit, search, filter, activate/deactivate or archive employees. Archiving disables the login but preserves attendance and leave history.
`.trim();
