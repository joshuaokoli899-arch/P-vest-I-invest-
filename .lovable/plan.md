# Admin Dashboard Build Plan

## Immediate action

Manually confirm `joshuaokoli899@gmail.com` via the Auth Admin API so you can log in right away.

## Layout

Convert `/admin` from a single page into a sectioned admin area under `_authenticated/admin/`, using a left sidebar (shadcn Sidebar) with icons for each section. Existing user list moves to the Users page.

```
/admin                    -> overview (Reports & Analytics)
/admin/users              -> User Management (existing + role + ban)
/admin/deposits           -> Deposit Approval
/admin/withdrawals        -> Withdrawal Approval
/admin/plans/products     -> Investment Plans (CRUD)
/admin/plans/vip          -> VIP Plans (CRUD)
/admin/referrals          -> Referral Commissions
/admin/notifications      -> Notification broadcasts
/admin/banners            -> Homepage Hero Banners
/admin/tickets            -> Support Tickets (full ticketing)
```

All routes gated by a shared `_authenticated/admin/route.tsx` layout that checks `has_role(uid, 'admin')` and renders the sidebar shell.

## Sections

**User Management** — existing list + search, toggle email confirm, grant/revoke admin role, ban/unban (auth admin `banDuration`), view profile totals (deposits, active investments, balance).

**Deposit Approval** — list all rows from `deposits`, filter by status. Actions: Approve (status=approved, credit user balance), Reject (status=rejected, reason). Shows user, amount, method, submitted-at.

**Withdrawal Approval** — same shape for `withdrawals`. Approve deducts balance; Reject returns funds/notifies user.

**Investment Plans / VIP Plans** — new `plans` table (key, label, tier, amount, daily_payout, cycle_days, total_payout, active, sort_order). Seed with current hardcoded plans. Public pages + dashboard purchase flow switch to reading from DB via a public server fn. Admin CRUD forms (create/edit/disable/reorder).

**Referral Commissions** — list `referrals` with referrer, referred user, bonus, withdrawable. Admin can toggle `withdrawable`, edit bonus, and set a global default commission % (stored in new `app_settings` KV table) applied by the signup trigger.

**Notifications** — broadcast composer: title + body + audience (all users / specific user / users with active plan). Inserts rows into `notifications` for each recipient. Also lists recent broadcasts.

**Banner Management** — new `banners` table (title, subtitle, cta_label, cta_url, image_url, active, sort_order). Image upload to a new `banners` storage bucket. Homepage hero reads active banners and renders as an auto-rotating carousel.

**Support Tickets** — new tables:

- `support_tickets` (user_id, subject, status: open/pending/closed, last_message_at)
- `ticket_messages` (ticket_id, sender_id, is_admin, body, created_at)
  User side: "Support" page in dashboard to create a ticket and view thread. Admin side: inbox list + thread view with reply box; status controls.

**Reports & Analytics** (overview) — stat cards (total users, active investments, pending deposits/withdrawals, total AUM, total paid out), 30-day charts for signups, deposits, withdrawals using recharts.

## Backend

New migration:

- Tables: `plans`, `banners`, `support_tickets`, `ticket_messages`, `app_settings`.
- Storage bucket `banners` (public read).
- RLS: admin-only writes via `has_role`, user-scoped reads for tickets, public reads for `plans` (active) and `banners` (active).
- GRANT blocks per rule; `service_role` on all.
- Seed `plans` from `src/lib/plans.ts`.
- Add `balance` to `profiles` (or a `wallet` table) if not already present — needed for deposit/withdrawal approvals to credit/debit. (Will verify current schema; if a balance model already exists reuse it.)

New server functions in `src/lib/`:

- `admin.functions.ts` — extend with: setUserRole, banUser, listDeposits/approveDeposit/rejectDeposit, listWithdrawals/approveWithdrawal/rejectWithdrawal, adminStats.
- `plans.functions.ts` — listPlansPublic, listPlansAdmin, upsertPlan, deletePlan.
- `banners.functions.ts` — listBannersPublic, listBannersAdmin, upsertBanner, deleteBanner, uploadBanner.
- `notifications.functions.ts` — broadcastNotification, listBroadcasts.
- `referrals.functions.ts` — listReferralsAdmin, updateReferral, setDefaultCommission.
- `tickets.functions.ts` — user (createTicket, listMyTickets, getTicket, postMessage) + admin (listAllTickets, adminReply, setStatus).

All admin fns start with `assertAdmin(context)` (already present pattern). All use `requireSupabaseAuth`; only privileged Auth Admin operations dynamic-import `client.server`.

## Frontend

- `src/components/admin/AdminShell.tsx` — sidebar + header, reusing existing DashboardShell styling.
- Route files for each section listed above, using TanStack Query + `useServerFn` + `useMutation` pattern with toast feedback.
- Homepage hero (`src/routes/index.tsx`) updated to render banner carousel from DB.
- Investments/plans display pages updated to source data from the new server fn instead of hardcoded arrays (keeps type shape identical).
- Dashboard gets a "Support" link + ticket pages for end users.

## Out of scope for this pass

- Payments provider integration (approvals stay manual).
- Email delivery of notifications (in-app only).
- Fine-grained audit log.

Confirm and I'll build it.
