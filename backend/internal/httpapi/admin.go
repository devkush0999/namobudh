package httpapi

import "github.com/devkush0999/namobudh/backend/internal/product"

func (a productAPI) adminRoutes() {
	bind(a, "PUT /v1/notifications/devices", product.RegisterDevice)
	bind(a, "DELETE /v1/notifications/devices/{id}", product.UnregisterDevice)
	bindScoped(a, "GET /v1/admin/push", "operations", product.PushHealth)
	bind(a, "GET /v1/account/deletion", product.DeletionStatus)
	bind(a, "POST /v1/account/deletion", product.RequestDeletion)
	bind(a, "DELETE /v1/account/deletion/{id}", product.CancelDeletion)
	bind(a, "GET /v1/account/sessions", product.MySessions)
	bind(a, "DELETE /v1/account/sessions/others", product.EndOtherSessions)
	bindScoped(a, "GET /v1/admin/deletions", "trust", product.DeletionQueue)
	bindScoped(a, "POST /v1/admin/deletions/{id}/complete", "trust", product.CompleteDeletion)
	bindScoped(a, "GET /v1/admin/villages", "operations", product.VillageInventory)
	bindScoped(a, "POST /v1/admin/villages", "operations", product.ManageVillage)
	bindScoped(a, "POST /v1/admin/villages/{id}", "operations", product.ManageVillage)
	bindScoped(a, "GET /v1/admin/switches", "operations", product.Switches)
	bindScoped(a, "POST /v1/admin/switches", "owner", product.SetSwitch)
	bindScoped(a, "GET /v1/admin/submissions", "trust", product.Inventory)
	bindScoped(a, "POST /v1/admin/submissions/{id}/actions", "trust", product.Intervene)
	bindScoped(a, "GET /v1/admin/reports", "trust", product.ReportInventory)
	bindScoped(a, "GET /v1/admin/me", "any", product.AdminMe)
	bindScoped(a, "GET /v1/admin/dashboard", "operations", product.Dashboard)
	bindScoped(a, "GET /v1/admin/audit", "audit", product.AdminHistory)
	bindScoped(a, "GET /v1/admin/staff", "owner", product.Staff)
	bindScoped(a, "POST /v1/admin/staff/{id}/roles", "owner", product.SetRole)
	bindScoped(a, "GET /v1/admin/users", "trust", product.Users)
	bindScoped(a, "GET /v1/admin/users/{id}", "trust", product.User)
	bindScoped(a, "POST /v1/admin/users/{id}/actions", "trust", product.UserAction)
}
