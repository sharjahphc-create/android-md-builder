plugins {
    id("org.jetbrains.kotlin.jvm") version "2.1.0"
    id("org.jetbrains.intellij.platform") version "2.20.1"
}

group = "com.elisha.mdbuilder"
version = "0.1.0"

repositories {
    mavenCentral()
    intellijPlatform {
        defaultRepositories()
    }
}

dependencies {
    intellijPlatform {
        intellijIdeaCommunity("2025.1")
        bundledPlugin("com.intellij.modules.jcef")
    }
}

kotlin {
    jvmToolchain(21)
}

val buildWebApp by tasks.registering(Exec::class) {
    workingDir = file("../web")
    val isWindows = System.getProperty("os.name").lowercase().contains("win")
    commandLine = if (isWindows) listOf("cmd", "/c", "npm", "run", "build") else listOf("npm", "run", "build")
}

val copyWebDist by tasks.registering(Copy::class) {
    dependsOn(buildWebApp)
    from("../web/dist")
    into("src/main/resources/web")
}

tasks.processResources {
    dependsOn(copyWebDist)
}
