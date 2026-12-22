/* global __dirname */
const { withDangerousMod, withXcodeProject } = require("expo/config-plugins");
const fs = require("fs");
const path = require("path");

const TARGET = "DailyWidgetExtension";
const APP_GROUP = "group.com.juancastro.sudokuapp";
const DEPLOYMENT_TARGET = "16.4";
const SOURCE_DIR = path.join(__dirname, "..", "ios-widget");

const getSwiftFiles = () => fs.readdirSync(SOURCE_DIR).filter((file) => file.endsWith(".swift"));

const getInfoPlist = (version, buildNumber) =>
  `<?xml version="1.0" encoding="UTF-8"?>
  <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
  <plist version="1.0">
  <dict>
    <key>CFBundleDevelopmentRegion</key>
    <string>en</string>
    <key>CFBundleDisplayName</key>
    <string>Sudoku.Jc</string>
    <key>CFBundleExecutable</key>
    <string>$(EXECUTABLE_NAME)</string>
    <key>CFBundleIdentifier</key>
    <string>$(PRODUCT_BUNDLE_IDENTIFIER)</string>
    <key>CFBundleInfoDictionaryVersion</key>
    <string>6.0</string>
    <key>CFBundleName</key>
    <string>$(PRODUCT_NAME)</string>
    <key>CFBundlePackageType</key>
    <string>$(PRODUCT_BUNDLE_PACKAGE_TYPE)</string>
    <key>CFBundleShortVersionString</key>
    <string>${version}</string>
    <key>CFBundleVersion</key>
    <string>${buildNumber}</string>
    <key>NSExtension</key>
    <dict>
      <key>NSExtensionPointIdentifier</key>
      <string>com.apple.widgetkit-extension</string>
    </dict>
  </dict>
  </plist>
  `;

const ENTITLEMENTS = `<?xml version="1.0" encoding="UTF-8"?>
  <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN"
  "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
  <plist version="1.0">
  <dict>
    <key>com.apple.security.application-groups</key>
    <array>
      <string>${APP_GROUP}</string>
    </array>
  </dict>
  </plist>
  `;

const withWidgetFiles = (config) =>
  withDangerousMod(config, [
    "ios",
    (config) => {
      const targetDir = path.join(config.modRequest.platformProjectRoot, TARGET);
      fs.mkdirSync(targetDir, { recursive: true });

      getSwiftFiles().forEach((file) =>
        fs.copyFileSync(path.join(SOURCE_DIR, file), path.join(targetDir, file)),
      );
      fs.writeFileSync(
        path.join(targetDir, `${TARGET}-Info.plist`),
        getInfoPlist(config.version, config.ios.buildNumber ?? "1"),
      );
      fs.writeFileSync(path.join(targetDir, `${TARGET}.entitlements`), ENTITLEMENTS);

      return config;
    },
  ]);

const withWidgetTarget = (config) =>
  withXcodeProject(config, (config) => {
    const project = config.modResults;
    if (project.pbxTargetByName(TARGET)) return config;

    const { objects } = project.hash.project;
    objects.PBXTargetDependency ??= {};
    objects.PBXContainerItemProxy ??= {};

    const swiftFiles = getSwiftFiles();
    const group = project.addPbxGroup(swiftFiles, TARGET, TARGET);
    project.addToPbxGroup(group.uuid, project.getFirstProject().firstProject.mainGroup);

    const target = project.addTarget(
      TARGET,
      "app_extension",
      TARGET,
      `${config.ios.bundleIdentifier}.DailyWidget`,
    );
    project.addBuildPhase(swiftFiles, "PBXSourcesBuildPhase", "Sources", target.uuid);
    project.addBuildPhase([], "PBXFrameworksBuildPhase", "Frameworks", target.uuid);
    project.addBuildPhase([], "PBXResourcesBuildPhase", "Resources", target.uuid);

    Object.values(project.pbxXCBuildConfigurationSection())
      .filter(({ buildSettings }) => buildSettings?.PRODUCT_NAME === `"${TARGET}"`)
      .forEach(({ buildSettings }) =>
        Object.assign(buildSettings, {
          APPLICATION_EXTENSION_API_ONLY: "YES",
          CODE_SIGN_ENTITLEMENTS: `${TARGET}/${TARGET}.entitlements`,
          CODE_SIGN_STYLE: "Automatic",
          CURRENT_PROJECT_VERSION: `"${config.ios?.buildNumber ?? "1"}"`,
          IPHONEOS_DEPLOYMENT_TARGET: DEPLOYMENT_TARGET,
          MARKETING_VERSION: `"${config.version}"`,
          SWIFT_VERSION: "5.0",
          TARGETED_DEVICE_FAMILY: '"1"',
        }),
      );

    return config;
  });

module.exports = (config) => withWidgetTarget(withWidgetFiles(config));
