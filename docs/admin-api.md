# Admin API

This is the server contract for a future panel. Use the normal sign-in endpoints, then GET /v1/admin/me to discover platform scopes. All /v1/admin commands require an active bearer session. POST requires a sign-in within 15 minutes, a fresh Idempotency-Key per logical operation and a reason of 3–300 characters. Reuse that key only for retries. Refresh does not extend the sign-in window. Failed access returns 403. A conflicting version returns 409. Page with after=<last UUID>.

## Bootstrap

A trusted database operator must verify the first owner's identity. Bind a verified account UUID as owner_id in psql on the intended environment. Review the expiry and use separate accounts in staging. Owner cannot be assigned by HTTP.

~~~sql
INSERT INTO platform_staff(user_id,scope,expires_at)
SELECT id,'owner',now()+interval '7 days' FROM auth_users
WHERE id=:'owner_id'::uuid AND suspended_at IS NULL;
~~~

| Scope | Allowed actions |
| --- | --- |
| owner | All /admin routes, GET /admin/staff and POST /admin/staff/{account_id}/roles. Grant one scope with expires_at or revoke with revoke=true. No self grants or owner modification. |
| trust | GET /admin/users?q= and /admin/users/{id}. Search ID or display name. POST /admin/users/{id}/actions accepts suspend, restore or logout_all with expected_version. |
| operations | GET /admin/dashboard returns platform counts, including active sessions, open reports and pending reviews. |
| audit | GET /admin/audit?q= returns newest first. Optional q is the exact resource key. |
| access | Existing village moderator provisioning and village metrics. |
| support | Existing /staff/support and /support/{id}/answer. |
| editor | Stored in content_editors. Existing /editorial routes require independent approval. This grant alone does not authorize /admin. |

An owner receives no implicit editorial, village review or support rights. Use distinct operational accounts for scoped workflows. Keep audit reasons free of personal data. Role changes and user actions are audited in the same transaction. Account lists omit credential material and contact values. Suspension denies session issuance, refresh and protected requests, revokes active sessions and removes contact grants. Restoration requires fresh login. Previously published content is moderated separately. Remove staff permissions before account intervention. Local tests cover denied roles, expiry, self-protection, rollback, suspension, stale versions and restoration.
