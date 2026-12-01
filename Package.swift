// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "CapgoCapacitorNfc",
    platforms: [.iOS(.v16)],
    products: [
        .library(
            name: "CapgoCapacitorNfc",
            targets: ["NfcPlugin"])
    ],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor.git", from: "9.0.0")
    ],
    targets: [
        .target(
            name: "NfcPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor")
            ],
            path: "ios/Sources/NfcPlugin"),
        .testTarget(
            name: "NfcPluginTests",
            dependencies: ["NfcPlugin"],
            path: "ios/Tests/NfcPluginTests")
    ]
)
