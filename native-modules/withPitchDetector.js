/**
 * Expo Config Plugin for Native Pitch Detector Module
 *
 * This plugin automatically copies the native pitch detection module files
 * to the iOS project during expo prebuild.
 */

const { withXcodeProject, withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const NATIVE_MODULE_FILES = [
  'PitchDetectorModule.swift',
  'PitchDetectorModule.m',
];

function withPitchDetector(config) {
  // Copy files after prebuild
  config = withDangerousMod(config, [
    'ios',
    async (config) => {
      const projectRoot = config.modRequest.projectRoot;
      const platformProjectRoot = config.modRequest.platformProjectRoot;

      // Find the app target directory (e.g., PitchPerfectv2)
      const iosDir = platformProjectRoot;
      const appDirs = fs
        .readdirSync(iosDir)
        .filter(
          (f) =>
            fs.statSync(path.join(iosDir, f)).isDirectory() &&
            !f.startsWith('.') &&
            !f.endsWith('.xcodeproj') &&
            !f.endsWith('.xcworkspace') &&
            f !== 'Pods' &&
            f !== 'build'
        );

      if (appDirs.length === 0) {
        console.warn('[PitchDetector] Could not find app directory');
        return config;
      }

      const appDir = path.join(iosDir, appDirs[0]);
      const sourceDir = path.join(projectRoot, 'native-modules', 'ios');

      // Copy each native module file
      for (const file of NATIVE_MODULE_FILES) {
        const sourcePath = path.join(sourceDir, file);
        const destPath = path.join(appDir, file);

        if (fs.existsSync(sourcePath)) {
          fs.copyFileSync(sourcePath, destPath);
          console.log(`[PitchDetector] Copied ${file} to ${appDir}`);
        } else {
          console.warn(`[PitchDetector] Source file not found: ${sourcePath}`);
        }
      }

      return config;
    },
  ]);

  // Add files to Xcode project
  config = withXcodeProject(config, (config) => {
    const xcodeProject = config.modResults;
    const targetName = xcodeProject.getFirstTarget().firstTarget.name;
    const groupName = targetName;

    // Get the main group
    const mainGroup = xcodeProject.getFirstProject().firstProject.mainGroup;

    // Add source files to the project
    for (const file of NATIVE_MODULE_FILES) {
      const filePath = `${targetName}/${file}`;

      // Check if file is already in project
      const fileRefSection = xcodeProject.pbxFileReferenceSection();
      const existingFile = Object.values(fileRefSection).find(
        (ref) => ref.path === file || ref.name === file
      );

      if (!existingFile) {
        // Add file based on type
        if (file.endsWith('.swift')) {
          xcodeProject.addSourceFile(filePath, null, groupName);
          console.log(`[PitchDetector] Added ${file} to Xcode project`);
        } else if (file.endsWith('.m')) {
          xcodeProject.addSourceFile(filePath, null, groupName);
          console.log(`[PitchDetector] Added ${file} to Xcode project`);
        }
      } else {
        console.log(`[PitchDetector] ${file} already in Xcode project`);
      }
    }

    return config;
  });

  return config;
}

module.exports = withPitchDetector;
