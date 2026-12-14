/**
 * Deterministic keyword-based answers used when Gemini is not configured or unavailable.
 * This is NOT generative AI and is labelled as such in the API response and UI.
 * Personal numbers come from the same authorised, role-scoped context the AI would receive.
 */
const has = (text, ...words) => words.some((w) => text.includes(w));

export function faqAnswer(message, context) {
  const q = ` ${message.toLowerCase()} `;
  const isAdmin = context.role === 'ADMIN';

  if (has(q, 'approve', 'reject', 'review')) {
    return isAdmin
      ? 'To approve or reject leave: open "Leave Requests" in the sidebar, filter by PENDING, click "Review" on a request, choose Approve or Reject, optionally add remarks, and confirm. Each request can only be reviewed once.'
      : 'Leave requests are approved or rejected by an admin. You can follow the status of your requests under "My Leaves".';
  }

  if (has(q, 'apply', 'request leave', 'take leave', 'new leave')) {
    return isAdmin
      ? 'Employees apply for leave from their own dashboard ("My Leaves" → "Apply for Leave"). As an admin you review the requests under "Leave Requests".'
      : 'To apply for leave: open "My Leaves" (or click "Apply for Leave" on your dashboard), choose the leave type, select start and end dates, write a short reason and submit. The request starts as PENDING until an admin reviews it.';
  }

  if (has(q, 'leave status', 'my leave', 'leave request', 'leaves', 'pending')) {
    if (isAdmin) return `There are currently ${context.stats.pendingLeaves} pending leave request(s) awaiting review. Open "Leave Requests" to review them.`;
    const l = context.data.leaves;
    const latest = context.data.recentLeaves[0];
    const latestText = latest
      ? ` Your most recent request (${latest.leaveType}, ${latest.startDate} to ${latest.endDate}) is ${latest.status}.`
      : ' You have not applied for any leave yet.';
    return `You have ${l.PENDING} pending, ${l.APPROVED} approved and ${l.REJECTED} rejected leave request(s).${latestText}`;
  }

  if (has(q, 'how many days', 'present', 'absent', 'days have i')) {
    if (isAdmin) {
      const t = context.stats.today;
      return `Today: ${t.present} present, ${t.absent} absent and ${t.unmarked} not yet marked (out of ${context.stats.activeEmployees} active employees).`;
    }
    const a = context.data.attendance;
    return `According to your attendance records you have been marked present on ${a.present} day(s) and absent on ${a.absent} day(s). Today's status: ${context.data.todayStatus}.`;
  }

  if (has(q, 'attendance', 'check in', 'check-in', 'mark')) {
    return isAdmin
      ? 'To mark attendance: open "Attendance", pick a date, and click Present or Absent for each employee. You can also filter historical records by employee, date range and status.'
      : 'Open "My Attendance" in the sidebar to see today\'s status and your full attendance history. Attendance is marked by an admin.';
  }

  if (has(q, ' hello ', ' hi ', ' hey ', ' help ')) {
    return 'Hello! I can help with applying for leave, checking leave status, attendance, and how admins review requests. Try one of the suggested questions.';
  }

  return "I can only answer questions about this HRMS (leave, attendance, employees, and how to use the app). I couldn't match your question — please rephrase it or contact HR for anything else.";
}
