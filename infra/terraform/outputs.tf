output "web_url" {
  description = "Cloud Run web app URL"
  value       = google_cloud_run_v2_service.web.uri
}

output "worker_url" {
  description = "Cloud Run worker service URL"
  value       = google_cloud_run_v2_service.worker.uri
}

output "database_connection" {
  description = "Cloud SQL connection name"
  value       = google_sql_database_instance.main.connection_name
}

output "storage_bucket" {
  description = "GCS reports bucket name"
  value       = google_storage_bucket.reports.name
}

output "artifact_registry" {
  description = "Artifact Registry repository"
  value       = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.main.repository_id}"
}
