# Business rules and acceptance cases

[Screen scope](screens.csv) · [Pilot operations](nagpur.md)

## Publication and access model

Separate **visibility** (public, unlisted, private), **entry** (open, registration, restricted, unknown) and **status** (draft, review, confirmed, cancelled, completed). “Changed” is an indicator on the latest confirmed revision. Cancellation retains the public URL. A completed notice points to a new occurrence only if one exists.

| Scenario | Expected output | Must prevent |
| --- | --- | --- |
| Confirmed public talk, free entry | Latest local start, room, language, issuer and open entry | A fabricated seat reservation |
| Public course with prerequisites | Show exact approved rule above the centre link | Treating a save, reminder or follow as admission |
| Entry unknown or external link removed | Confirm with organiser, suppress broken action | Defaulting to walk-in admission |
| Visitor hours differ from hall event | Show both labelled on place page, event time primary on detail | Using opening hours as event time |
| Talk followed by restricted sitting | Two independent cards and eligibility summaries | Inheriting entry conditions across sessions |
| Repeated full-moon programme | Each occurrence independently approved | Automatically publishing next month from last month |
| Same name across localities | Show locality, landmark and named organiser | Auto-merge by title or phone |
| Time changes from 10 to 9 | Display 9 first, original 10 secondary and dated revision | Stale reminders or duplicate alerts |
| Entire occurrence cancelled | Old link shows cancellation at top and removes application CTA | Silent deletion or redirect to unrelated session |
| New translation is pending | Show original update with language label, retire old translated time | Stale translated details outranking a correction |
| Conflicting sources | Mark disputed information under review and pause affected promotions | Unreviewed public edits |
| Public mistake report | Private ticket with reference and restricted staff notes | Reporter contact in public revisions |
| Publish rights expire mid-edit | Recheck grants at commit and preserve private draft for review | Approving from cached privileges |
| Unlisted invite forwarded | Explain anyone holding a current link can open it before host selects this mode | Suggesting an unlisted URL is private |
| Private link forwarded | Generic gate until identity and active guest approval match | Title, phone, photo, date or address in preview |
| Host revokes or rotates | Old token stops working. Rotation preserves approved guest records unless explicitly revoked | Old previews reopening protected content |
| Public talk alongside family memorial | Public record contains only approved public details | Inference of host or guest list via API or calendar |
| Reader opts out after queueing | Recheck consent and mute before dispatch | Retry bypassing an opt-out |

## Acceptance drills

1. Use three independent reader sessions. Change time on the publisher desk. Refresh the original public link from a messaging app, a stale browser and the app. All show the latest authorised version. Offline view shows last-check time and a clear stale warning.
2. Submit a correction concurrently from primary and backup against revision 4. Exactly one produces revision 5. The other must review the current state before trying again. Replaying the successful request returns its original result.
3. Cancel after an earlier notification enters the queue. Run the worker twice. The cancelled reminder stays suppressed. One eligible cancellation notice is recorded per recipient and channel. A previously delivered OS notification always opens current status.
4. Record one public listing with a restricted course. Ask a first-time visitor whether they can arrive without applying. If unclear, revise the wording and retest. Disable unverified external destinations.
5. Open a private link through an anonymous preview crawler, wrong account, expired token and revoked guest. All return non-revealing content. Sign out while details are open and test app switcher, back navigation and local cache.
6. Suspend a disputed publisher. Verify immediate loss of edit rights, preserved audit history and independent restoration review. A site reviewer must be unable to approve their own claim.

Record device, build, fixture, expected and observed outputs, evidence ID, reviewer and date. These are proposed tests. Live acceptance has yet to run.
