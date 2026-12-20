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

## Platform operations

- Operations can GET /admin/villages?q=, POST /admin/villages and POST /admin/villages/{id}. Use the registered code and expected_version for edits. Village IDs remain stable and there is no cascade-delete endpoint.
- Operations can GET /admin/switches. Only owner can POST /admin/switches with action, enabled, reason and expected_version. Actions include posting, enquiries, contact and push. **Disabling contact deletes all current grants** so re-enabling requires both parties to consent again. Posting limits new submissions, replies, listings, photos, services, changes and events. It does not hide published items.
- Trust can GET /admin/submissions?q=pending and GET /admin/reports. Optional village_id scopes either query. These return metadata only. A separate staff member can POST /admin/submissions/{id}/actions with expected_version, reason and remove or cancel. Cancel keeps a published event cancellation visible. Remove is a takedown. Review reports in the village queue for private details and formal decisions.

## Existing scoped APIs for the panel

| Workflow | Read | Write | Permission |
| --- | --- | --- | --- |
| Village team | /villages/{id}/moderators | POST same | access |
| Local review | /villages/{id}/reviews | /reviews/{id}/decision | village moderator |
| Photos and changes | /villages/{id}/photos or /changes under the village | /photos/{id}/decision or /changes/{id}/decision | village moderator |
| Reports | /villages/{id}/reports | /reports/{id}/decision | village moderator |
| Centre approval and evidence | /villages/{id}/suggestions or /villages/{id}/claims | /centres/{id}/decision or /claims/{id}/decision | village moderator |
| Venue check | /centres/{id}/venue-checks | /family/{id}/verify | verified venue delegate |
| Support | /staff/support | /support/{id}/answer | support |
| Education, practice and articles | /editorial | /editorial, publish, withdraw and discard | editor |
| Village audit and metrics | /villages/{id}/audit and /villages/{id}/overview | separate role decisions | village moderator |

Private invitation tokens, contact values, OTPs and password material are excluded. Admin commands cover the platform, while independent reviewers still approve local submissions.

## Account closure

GET /account/sessions shows current active sessions. DELETE /account/sessions/others ends other sessions. With a recent sign-in POST /account/deletion with confirm=true to request closure. GET /account/deletion returns the latest state. DELETE /account/deletion/{request_id} cancels a pending request.

Trust staff list /admin/deletions. **POST /admin/deletions/{request_id}/complete is irreversible.** Match the requesting user_id, supply a reason, confirm operational handoffs and remove privileged roles first. No admin can open a request on another user's behalf. Completion removes login methods, sessions, profile, uploads, guest access, consent and private records, closes enquiries and redacts authored submissions. It retains an opaque account tombstone, decisions, reports, institutional records, editorial publications and other participants' data. This is not a guarantee of legal erasure. Define backup expiry, report retention, provider revocation, and a manual review for personal data in retained free text before enabling production closures. On-device data is separate.
