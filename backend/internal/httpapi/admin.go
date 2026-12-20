package httpapi

import "github.com/devkush0999/namobudh/backend/internal/product"

func (a productAPI) adminRoutes() {
	bindScoped(a, "GET /v1/admin/me", "any", product.AdminMe)
	bindScoped(a, "GET /v1/admin/dashboard", "operations", product.Dashboard)
	bindScoped(a, "GET /v1/admin/audit", "audit", product.AdminHistory)
	bindScoped(a, "GET /v1/admin/staff", "owner", product.Staff)
	bindScoped(a, "POST /v1/admin/staff/{id}/roles", "owner", product.SetRole)
	bindScoped(a, "GET /v1/admin/users", "trust", product.Users)
	bindScoped(a, "GET /v1/admin/users/{id}", "trust", product.User)
	bindScoped(a, "POST /v1/admin/users/{id}/actions", "trust", product.UserAction)
}
