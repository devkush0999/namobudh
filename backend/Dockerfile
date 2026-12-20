FROM scratch
COPY --chmod=0444 ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
COPY --chmod=0555 api /api
USER 65532:65532
EXPOSE 8082
ENTRYPOINT ["/api"]
