package httpapi

import (
	"context"
	"errors"
	"fmt"
	"github.com/devkush0999/namobudh/backend/internal/cloudinary"
	"log/slog"
	"net/http"
	"strings"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/product"
)

type productAPI struct {
	mux      *http.ServeMux
	services AuthServices
	log      *slog.Logger
}

func (a productAPI) routes() {
	a.adminRoutes()
	bind(a, "POST /v1/media/presign", a.services.Product.Presign)
	bind(a, "POST /v1/media/{id}/confirm", a.services.Product.ConfirmMedia)
	bind(a, "GET /v1/media/{id}/download", a.services.Product.MediaLink)
	bind(a, "DELETE /v1/media/{id}", product.RemoveMedia)
	bind(a, "GET /v1/profile/avatar", product.Avatar)
	bind(a, "GET /v1/submissions/{id}/media", product.Gallery)
	bind(a, "GET /v1/villages/{id}/media", product.MediaQueue)
	bind(a, "POST /v1/media/{id}/decision", product.ReviewMedia)
	bind(a, "POST /v1/editorial/{id}/discard", product.DiscardDraft)
	bind(a, "GET /v1/villages/{id}/calendar", product.Calendar)
	bind(a, "PUT /v1/family/open", product.OpenUnlisted)
	bind(a, "POST /v1/listings/{id}/photos", product.UploadPhoto)
	bind(a, "GET /v1/listings/{id}/photos", product.Photos)
	bind(a, "GET /v1/villages/{id}/photos", product.PhotoQueue)
	bind(a, "GET /v1/photos/{id}", product.ReadPhoto)
	bind(a, "POST /v1/photos/{id}/decision", product.DecidePhoto)
	bind(a, "DELETE /v1/photos/{id}", product.DeletePhoto)
	bind(a, "PUT /v1/notifications/settings", product.SavePreferences)
	bind(a, "GET /v1/notifications/settings", product.Settings)
	bind(a, "POST /v1/support", product.Ticket)
	bind(a, "GET /v1/support", product.Tickets(false))
	bind(a, "GET /v1/staff/support", product.Tickets(true))
	bind(a, "POST /v1/support/{id}/answer", product.Answer)
	bind(a, "POST /v1/villages/{id}/moderators", product.ManageModerator)
	bind(a, "GET /v1/villages/{id}/moderators", product.Moderators)
	bind(a, "GET /v1/villages/{id}/overview", product.Overview)
	bind(a, "POST /v1/villages/{id}/circles", product.NewCircle)
	bind(a, "GET /v1/centres/{id}/events", product.CentreEvents)
	bind(a, "POST /v1/submissions/{id}/changes", product.Propose)
	bind(a, "GET /v1/villages/{id}/changes", product.Changes)
	bind(a, "POST /v1/changes/{id}/decision", product.DecideChange)
	bind(a, "POST /v1/centres/{id}/family", product.FamilyRequest)
	bind(a, "GET /v1/centres/{id}/venue-checks", product.VenueChecks)
	bind(a, "POST /v1/family/{id}/verify", product.VerifyVenue)
	bind(a, "GET /v1/family", product.FamilyList)
	bind(a, "PUT /v1/family/{id}/link", product.Rotate)
	bind(a, "DELETE /v1/family/{id}/link", product.RevokeLink)
	bind(a, "POST /v1/family/request", product.RequestGuest)
	bind(a, "GET /v1/family/{id}/guests", product.GuestQueue)
	bind(a, "POST /v1/family/{id}/guests", product.DecideGuest)
	bind(a, "DELETE /v1/family/{id}", product.CancelFamily)
	bind(a, "POST /v1/villages/{id}/centres", product.Suggest)
	bind(a, "GET /v1/villages/{id}/centres", product.Centres)
	bind(a, "GET /v1/centres/{id}", product.CentreInfo)
	bind(a, "PUT /v1/centres/{id}/follow", product.Follow)
	bind(a, "DELETE /v1/centres/{id}/follow", product.Unfollow)
	bind(a, "GET /v1/following", product.Following)
	bind(a, "POST /v1/centres/{id}/claims", product.Claim)
	bind(a, "GET /v1/villages/{id}/suggestions", product.CentreQueue)
	bind(a, "GET /v1/villages/{id}/claims", product.Claims)
	bind(a, "GET /v1/villages/{id}/audit", product.Audit)
	bind(a, "POST /v1/centres/{id}/decision", product.DecideCentre(false))
	bind(a, "POST /v1/claims/{id}/decision", product.DecideCentre(true))
	bind(a, "POST /v1/editorial", product.Draft)
	bind(a, "GET /v1/editorial", product.Drafts)
	bind(a, "POST /v1/editorial/{id}/publish", product.Publish)
	bind(a, "POST /v1/editorial/{id}/withdraw", product.Withdraw)
	a.mux.HandleFunc("GET /v1/content", a.content)
	a.mux.HandleFunc("GET /v1/content/{id}", a.content)
	bind(a, "POST /v1/reports", product.Report)
	bind(a, "GET /v1/reports/me", product.MyReports)
	bind(a, "GET /v1/villages/{id}/reports", product.ReportQueue)
	bind(a, "POST /v1/reports/{id}/decision", product.Resolve)
	bind(a, "GET /v1/notifications", product.Notices)
	bind(a, "PUT /v1/notifications/{id}/read", product.MarkRead)
	bind(a, "PUT /v1/notifications/read", product.MarkAll)
	bind(a, "PUT /v1/submissions/{id}/like", product.Like)
	bind(a, "DELETE /v1/submissions/{id}/like", product.Unlike)
	bind(a, "POST /v1/services/{id}/enquiries", product.CreateEnquiry)
	bind(a, "GET /v1/enquiries", product.Enquiries)
	bind(a, "GET /v1/enquiries/{id}", product.EnquiryDetail)
	bind(a, "POST /v1/enquiries/{id}/decision", product.Respond(true))
	bind(a, "POST /v1/enquiries/{id}/estimates", product.Quote)
	bind(a, "PUT /v1/enquiries/{id}/contact/me", product.Grant)
	bind(a, "GET /v1/enquiries/{id}/contact", product.Contact)
	bind(a, "DELETE /v1/enquiries/{id}/contact/me", product.Revoke)
	bind(a, "POST /v1/enquiries/{id}/close", product.Respond(false))
	bind(a, "POST /v1/listings", product.CreateListing)
	bind(a, "POST /v1/listings/{id}/services", product.CreateService)
	bind(a, "GET /v1/listings", product.Directory(false))
	bind(a, "GET /v1/services", product.Directory(true))
	bind(a, "GET /v1/listings/{id}", product.ListingDetail)
	bind(a, "PATCH /v1/listings/{id}/availability", product.AvailabilityChange)
	bind(a, "POST /v1/events", product.CreateEvent)
	bind(a, "GET /v1/villages/{id}/events", product.Events)
	bind(a, "GET /v1/events/{id}", product.EventDetail)
	bind(a, "GET /v1/events/me", product.MyEvents)
	bind(a, "PUT /v1/events/{id}/save", product.SaveEvent)
	bind(a, "DELETE /v1/events/{id}/save", product.UnsaveEvent)
	bind(a, "PUT /v1/events/{id}/rsvp/me", product.RSVP(true))
	bind(a, "DELETE /v1/events/{id}/rsvp/me", product.RSVP(false))
	bind(a, "GET /v1/villages/{id}/circles", product.Circles)
	bind(a, "POST /v1/circles/{id}/memberships", product.JoinCircle)
	bind(a, "DELETE /v1/circles/{id}/memberships/me", product.LeaveCircle)
	bind(a, "GET /v1/circles/{id}/requests", product.Requests)
	bind(a, "POST /v1/circles/{id}/decision", product.DecideMember)
	bind(a, "POST /v1/circles/{id}/threads", product.CreateThread)
	bind(a, "GET /v1/circles/{id}/threads", product.Threads)
	bind(a, "POST /v1/threads/{id}/replies", product.CreateReply)
	bind(a, "GET /v1/threads/{id}/replies", product.Replies)
	bind(a, "GET /v1/submissions/me", product.Mine)
	bind(a, "GET /v1/villages/{id}/reviews", product.Reviews)
	bind(a, "POST /v1/reviews/{id}/decision", product.Review)
	bind(a, "DELETE /v1/submissions/{id}", product.Remove)
	bind(a, "GET /v1/villages", product.Villages)
	bind(a, "PUT /v1/villages/{id}/membership", product.JoinVillage)
	bind(a, "DELETE /v1/villages/{id}/membership", product.LeaveVillage)
	bind(a, "GET /v1/blocks", product.Blocks)
	bind(a, "PUT /v1/blocks/{id}", product.Block)
	bind(a, "DELETE /v1/blocks/{id}", product.Unblock)
}

func bind[T any](a productAPI, pattern string, fn product.Action[T]) {
	bindScoped(a, pattern, "", fn)
}
func bindScoped[T any](a productAPI, pattern, scope string, fn product.Action[T]) {
	if strings.Contains(pattern, " /v1/admin/") && scope == "" {
		panic("missing admin scope for " + pattern)
	}
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		p, ok := AuthenticatedPrincipal(r.Context())
		if !ok {
			authenticationRequired(w)
			return
		}
		var body T
		limit := int64(16384)
		if _, ok := any(body).(product.Photo); ok {
			limit = 700000
		}
		if _, empty := any(body).(product.Empty); !empty && !decodeJSONLimit(w, r, &body, limit) {
			return
		}
		q := r.URL.Query()
		req := product.Request{Actor: p.User.ID, Session: p.SessionID, Scope: scope, Month: q.Get("month"), Entry: q.Get("entry"), ID: r.PathValue("id"), Village: q.Get("village_id"), Search: q.Get("q"), Before: q.Get("after"), Operation: r.Method + " " + r.URL.Path, Key: r.Header.Get("Idempotency-Key")}
		switch pattern {
		case "POST /v1/media/presign", "POST /v1/events", "POST /v1/listings", "POST /v1/listings/{id}/photos", "POST /v1/listings/{id}/services", "POST /v1/circles/{id}/threads", "POST /v1/threads/{id}/replies", "POST /v1/submissions/{id}/changes":
			req.Switch = "posting"
		case "POST /v1/services/{id}/enquiries":
			req.Switch = "enquiries"
		case "PUT /v1/enquiries/{id}/contact/me", "GET /v1/enquiries/{id}/contact":
			req.Switch = "contact"
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		out, err := product.Run(ctx, a.services.Product, req, body, fn)
		switch {
		case err == nil:
			jsonResponse(w, 200, map[string]any{"data": out})
		case errors.Is(err, product.Limited):
			w.Header().Set("Retry-After", "60")
			failure(w, 429, "RATE_LIMITED", "Try again later.")
		case errors.Is(err, cloudinary.ErrUnavailable):
			failure(w, 503, "MEDIA_UNAVAILABLE", "Media service unavailable.")
		case errors.Is(err, product.Invalid):
			failure(w, 422, "INVALID_INPUT", "Check fields and idempotency key.")
		case errors.Is(err, product.Hidden):
			failure(w, 404, "UNAVAILABLE", "Record unavailable.")
		case errors.Is(err, product.Recent):
			failure(w, 403, "RECENT_SIGN_IN_REQUIRED", "Sign in again to make changes.")
		case errors.Is(err, product.Forbidden):
			failure(w, 403, "FORBIDDEN", "Permission required.")
		case errors.Is(err, product.Conflict):
			failure(w, 409, "CONFLICT", "Refresh before retrying.")
		default:
			a.log.Error("product request failed", "route", pattern, "type", fmt.Sprintf("%T", err))
			failure(w, 500, "INTERNAL", "Request failed.")
		}
	})
	a.mux.Handle(pattern, RequireActiveSession(a.services.Sessions, a.log, h))
}
