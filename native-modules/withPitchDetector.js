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
    const target = xcodeProject.getFirstTarget();
    const targetName = target.firstTarget.name;

    // Find the main group for the target
    const project = xcodeProject.getFirstProject().firstProject;
    const mainGroupId = project.mainGroup;
    const groups = xcodeProject.hash.project.objects['PBXGroup'];

    // Find the target's source group
    let targetGroupKey = null;
    for (const [key, group] of Object.entries(groups)) {
      if (group && typeof group === 'object' && group.name === targetName) {
        targetGroupKey = key;
        break;
      }
      // Also check path for groups without explicit name
      if (group && typeof group === 'object' && group.path === targetName) {
        targetGroupKey = key;
        break;
      }
    }

    // Add source files to the project
    for (const file of NATIVE_MODULE_FILES) {
      const filePath = `${targetName}/${file}`;

      // Check if file is already in project
      const fileRefSection = xcodeProject.pbxFileReferenceSection();
      const existingFile = Object.values(fileRefSection).find(
        (ref) => ref && typeof ref === 'object' && (ref.path === file || ref.name === file)
      );

      if (!existingFile) {
        // Add file to project - use target group if found, otherwise no group
        if (targetGroupKey) {
          xcodeProject.addSourceFile(filePath, { target: target.uuid }, targetGroupKey);
        } else {
          // Fallback: add without specifying group
          xcodeProject.addSourceFile(filePath, { target: target.uuid });
        }
        console.log(`[PitchDetector] Added ${file} to Xcode project`);
      } else {
        console.log(`[PitchDetector] ${file} already in Xcode project`);
      }
    }

    return config;
  });

  return config;
}

module.exports = withPitchDetector;
