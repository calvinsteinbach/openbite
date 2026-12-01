plugins { id("com.android.application") }

// Versionsnummer kommt vom Build-Skript (BUILD_NUMBER), muss bei jedem Build steigen.
val buildNumber = (System.getenv("BUILD_NUMBER") ?: "1").toInt()

android {
    namespace = "io.github.calvinsteinbach.openbite"
    compileSdk = 35

    defaultConfig {
        applicationId = "io.github.calvinsteinbach.openbite"
        minSdk = 29
        targetSdk = 34
        versionCode = buildNumber
        versionName = "1.0.$buildNumber"
    }

    signingConfigs {
        create("release") {
            System.getenv("KEYSTORE_FILE")?.let {
                storeFile = file(it)
                storeType = "pkcs12"
                storePassword = System.getenv("KEYSTORE_PASSWORD")
                keyAlias = "openbite"
                keyPassword = System.getenv("KEYSTORE_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation("androidx.webkit:webkit:1.12.1")
    // Barcode-Scanner von Google (über Play-Dienste, braucht keine Kamera-Berechtigung)
    implementation("com.google.android.gms:play-services-code-scanner:16.1.0")
}
