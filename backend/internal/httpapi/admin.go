package httpapi

import "github.com/devkush0999/namobudh/backend/internal/product"

func (a productAPI) adminRoutes() {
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
