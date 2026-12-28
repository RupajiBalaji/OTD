"""Generate only the missing Runner, keeping the existing Dart and Android app intact."""
import plistlib
import shutil
import subprocess
import tempfile
from pathlib import Path

APP = Path(__file__).resolve().parents[1]
IOS = APP / "ios"
BUNDLE = "com.otd.app"
PURPOSES = {
    "NSCameraUsageDescription": "Take photos of garments to add them to your OTD closet.",
    "NSPhotoLibraryUsageDescription": "Choose clothing photos for your closet or a picture for your style profile.",
}


def check(runner):
    plist = runner / "Runner/Info.plist"
    project = runner / "Runner.xcodeproj/project.pbxproj"
    if not plist.is_file() or not project.is_file():
        raise SystemExit("Incomplete iOS project. Existing files were left untouched.")
    info = plistlib.loads(plist.read_bytes())
    if any(not info.get(key, "").strip() for key in PURPOSES):
        raise SystemExit("Runner needs camera and photo library usage descriptions.")
    if f"PRODUCT_BUNDLE_IDENTIFIER = {BUNDLE};" not in project.read_text(encoding="utf-8"):
        raise SystemExit(f"Runner bundle ID does not match {BUNDLE}. Review the existing project.")


def main():
    if not IOS.exists():
        flutter = shutil.which("flutter")
        if not flutter:
            raise SystemExit("Flutter is missing from PATH.")
        with tempfile.TemporaryDirectory(dir=APP.parent) as scratch:
            template = Path(scratch) / "otd"
            subprocess.run([flutter, "create", "--no-pub", "--platforms=ios",
                            "--org=com.otd", "--project-name=otd", str(template)], check=True)
            runner = template / "ios"
            project = runner / "Runner.xcodeproj/project.pbxproj"
            original = project.read_text(encoding="utf-8")
            project.write_text(original.replace("com.otd.otd", BUNDLE), encoding="utf-8")
            plist = runner / "Runner/Info.plist"
            info = plistlib.loads(plist.read_bytes())
            info.update(PURPOSES)
            info["CFBundleDisplayName"] = "OTD"
            info["CFBundleName"] = "OTD"
            plist.write_bytes(plistlib.dumps(info, sort_keys=False))
            check(runner)
            runner.rename(IOS)
    check(IOS)
    print(f"Verified iOS Runner configuration for {BUNDLE}")


if __name__ == "__main__":
    main()
