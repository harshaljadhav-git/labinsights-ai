# Cloud SQL PostgreSQL instance

resource "google_sql_database_instance" "main" {
  name             = "labinsight-${var.environment}"
  database_version = "POSTGRES_15"
  region           = var.region

  settings {
    tier              = var.db_tier
    availability_type = var.environment == "prod" ? "REGIONAL" : "ZONAL"
    disk_size         = 20
    disk_autoresize   = true

    backup_configuration {
      enabled                        = true
      point_in_time_recovery_enabled = true
      backup_retention_settings {
        retained_backups = 7
      }
    }

    ip_configuration {
      ipv4_enabled = true
      ssl_mode     = "ENCRYPTED_ONLY"
    }

    database_flags {
      name  = "max_connections"
      value = "100"
    }
  }

  deletion_protection = var.environment == "prod"

  depends_on = [google_project_service.apis]
}

resource "google_sql_database" "main" {
  name     = "labinsight"
  instance = google_sql_database_instance.main.name
}

resource "google_sql_user" "main" {
  name     = "labinsight"
  instance = google_sql_database_instance.main.name
  password = var.db_password
}
