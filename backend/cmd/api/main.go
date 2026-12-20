package main

import (
	"context"
	"errors"
	"github.com/devkush0999/namobudh/backend/internal/cloudinary"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/auth"
	"github.com/devkush0999/namobudh/backend/internal/config"
	"github.com/devkush0999/namobudh/backend/internal/email"
	"github.com/devkush0999/namobudh/backend/internal/httpapi"
	"github.com/devkush0999/namobudh/backend/internal/product"
	"github.com/devkush0999/namobudh/backend/internal/profile"
	"github.com/devkush0999/namobudh/backend/internal/sms"
	"github.com/jackc/pgx/v5/pgxpool"
)

var version = "development"

func main() {
	if len(os.Args) == 2 && os.Args[1] == "--version" {
		println(version)
		return
	}
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	if err := run(logger); err != nil {
		logger.Error("api stopped", "reason", err.Error())
		os.Exit(1)
	}
}

func run(logger *slog.Logger) error {
	cfg, err := config.Load()
	if err != nil {
		return err
	}
	root, cancel := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer cancel()
	startup, stopStartup := context.WithTimeout(root, 10*time.Second)
	defer stopStartup()
	poolCfg, err := pgxpool.ParseConfig(cfg.DatabaseURL)
	if err != nil {
		return errors.New("invalid database configuration")
	}
	poolCfg.MaxConns = cfg.DBMaxConns
	poolCfg.MinConns = 0
	poolCfg.MaxConnLifetimeJitter = 5 * time.Minute
	pool, err := pgxpool.NewWithConfig(startup, poolCfg)
	if err != nil {
		return errors.New("database pool initialization failed")
	}
	defer pool.Close()
	if err := pool.Ping(startup); err != nil {
		return errors.New("database unavailable")
	}
	// Fail fast if migrations have not been applied.
	var table string
	if err := pool.QueryRow(startup, "SELECT 'auth_sessions'::regclass::text || 'auth_login_limits'::regclass::text || 'auth_refresh_tokens'::regclass::text || 'auth_password_resets'::regclass::text || 'auth_phone_otps'::regclass::text || 'auth_social_identities'::regclass::text || 'auth_social_challenges'::regclass::text || 'auth_contact_links'::regclass::text || 'auth_contact_link_limits'::regclass::text || 'user_profiles'::regclass::text || 'product_switches'::regclass::text || 'event_calendar'::regclass::text || 'editorial_pending'::regclass::text || 'admin_audit'::regclass::text || 'admin_submission_state'::regclass::text || 'account_deletions'::regclass::text || 'push_outbox'::regclass::text || 'media_assets'::regclass::text").Scan(&table); err != nil {
		return errors.New("apply database migrations before starting")
	}
	repo := auth.NewPostgresRegistrationRepository(pool)
	hasher := auth.Argon2Hasher{}
	svc := auth.NewService(repo, hasher, cfg.HashConcurrency)
	loginRepo := auth.NewPostgresLoginRepository(pool)
	access := auth.NewAccessTokens(cfg.AccessKey)
	loginSvc, err := auth.NewLoginService(startup, loginRepo, svc, hasher, access)
	if err != nil {
		return errors.New("login service initialization failed")
	}
	refreshSvc := auth.NewRefreshService(auth.NewPostgresRefreshRepository(pool), access)
	sessionSvc := auth.NewSessionService(auth.NewPostgresSessionRepository(pool), access)
	tokens := auth.NewVerificationTokens(cfg.VerificationKey)
	verification := auth.NewVerificationService(repo, svc, tokens)
	resetRepo := auth.NewPostgresPasswordResetRepository(pool)
	resetTokens := auth.NewPasswordResetTokens(cfg.ResetKey)
	resetSvc := auth.NewPasswordResetService(resetRepo, svc, resetTokens)
	phoneRepo := auth.NewPostgresPhoneOTPRepository(pool)
	phoneTokens := auth.NewPhoneOTPTokens(cfg.PhoneOTPKey)
	phoneSvc := auth.NewPhoneOTPService(phoneRepo, phoneTokens, access)
	socialVerifier := auth.NewSocialTokenVerifier(cfg.GoogleClientIDs, cfg.AppleClientIDs, nil)
	socialSvc := auth.NewSocialService(auth.NewPostgresSocialRepository(pool), socialVerifier, access)
	linkEmailTokens := auth.NewLinkEmailTokens(cfg.VerificationKey)
	linkPhoneTokens := auth.NewLinkPhoneTokens(cfg.PhoneOTPKey)
	linkSvc := auth.NewAccountLinkService(auth.NewPostgresAccountLinkRepository(pool), linkEmailTokens, linkPhoneTokens, svc, socialVerifier)
	profileSvc := profile.NewService(profile.NewPostgresRepository(pool))
	mailer := email.SMTPMailer{Address: cfg.SMTPAddress, From: cfg.SMTPFrom, Username: cfg.SMTPUsername, Password: cfg.SMTPPassword, AllowInsecureLocal: cfg.SMTPAllowInsecureLocal}
	cloud, err := cloudinary.New(os.Getenv("CLOUDINARY_CLOUD_NAME"), os.Getenv("CLOUDINARY_API_KEY"), os.Getenv("CLOUDINARY_API_SECRET"))
	if err != nil {
		return err
	}
	workerCtx, stopWorker := context.WithCancel(root)
	workerDone := make(chan struct{})
	go func() {
		defer close(workerDone)
		auth.RunChallengeDelivery(workerCtx, repo, mailer.SendVerification, tokens.Issue, "email-verification", logger)
	}()
	resetWorkerDone := make(chan struct{})
	go func() {
		defer close(resetWorkerDone)
		auth.RunChallengeDelivery(workerCtx, resetRepo, mailer.SendPasswordReset, resetTokens.Issue, "password-reset", logger)
	}()
	sendOTP := auth.SendChallenge(mailer.SendLocalOTP)
	if cfg.SMSDriver == "msg91" {
		sendOTP = sms.NewMSG91Sender(cfg.MSG91AuthKey, cfg.MSG91TemplateID, cfg.MSG91OTPVariable).SendOTP
	}
	phoneWorkerDone := make(chan struct{})
	go func() {
		defer close(phoneWorkerDone)
		auth.RunChallengeDelivery(workerCtx, phoneRepo, sendOTP, phoneTokens.Issue, "phone-otp", logger)
	}()
	linkEmailDone := make(chan struct{})
	go func() {
		defer close(linkEmailDone)
		auth.RunChallengeDelivery(workerCtx, auth.NewContactLinkQueue(pool, "email"), mailer.SendLinkEmail, linkEmailTokens.Issue, "link-email", logger)
	}()
	linkPhoneDone := make(chan struct{})
	go func() {
		defer close(linkPhoneDone)
		auth.RunChallengeDelivery(workerCtx, auth.NewContactLinkQueue(pool, "phone"), sendOTP, linkPhoneTokens.Issue, "link-phone", logger)
	}()
	products := &product.Store{Pool: pool}
	if cloud != nil {
		products.Cloud = cloud
	}
	mediaDone := make(chan struct{})
	go func() { defer close(mediaDone); products.RunMediaCleanup(workerCtx, logger) }()
	pushDone := make(chan struct{})
	go func() {
		defer close(pushDone)
		if token := os.Getenv("EXPO_PUSH_ACCESS_TOKEN"); token != "" {
			products.RunPush(workerCtx, product.ExpoSender(token), logger)
		}
	}()
	productDone := make(chan struct{})
	go func() { defer close(productDone); products.RunMaintenance(workerCtx, logger) }()
	cleanupDone := make(chan struct{})
	go func() { defer close(cleanupDone); auth.RunAuthCleanup(workerCtx, loginRepo, logger) }()
	defer func() {
		stopWorker()
		<-workerDone
		<-resetWorkerDone
		<-phoneWorkerDone
		<-linkEmailDone
		<-linkPhoneDone
		<-cleanupDone
		<-productDone
		<-pushDone
		<-mediaDone
	}()
	routes := httpapi.NewRouter(httpapi.AuthServices{
		Registration:  svc,
		Verification:  verification,
		Login:         loginSvc,
		Refresh:       refreshSvc,
		Sessions:      sessionSvc,
		PasswordReset: resetSvc,
		PhoneOTP:      phoneSvc,
		Social:        socialSvc,
		AccountLink:   linkSvc,
		Profile:       profileSvc,
		Product:       products,
	}, pool.Ping, logger)
	server := &http.Server{
		Addr:              cfg.Address,
		Handler:           httpapi.WithWebOrigin(routes, os.Getenv("EXPO_WEB_ORIGIN")),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      15 * time.Second,
		IdleTimeout:       60 * time.Second,
		MaxHeaderBytes:    16 << 10,
	}
	stopped := make(chan error, 1)
	go func() { logger.Info("api listening", "address", cfg.Address); stopped <- server.ListenAndServe() }()
	select {
	case err := <-stopped:
		if errors.Is(err, http.ErrServerClosed) {
			return nil
		}
		return err
	case <-root.Done():
		ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
		defer cancel()
		if err := server.Shutdown(ctx); err != nil {
			_ = server.Close()
			return err
		}
		return nil
	}
}
