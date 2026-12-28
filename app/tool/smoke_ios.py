"""Launch a simulator build, verify it stays open, and save the first screen."""
import json
import plistlib
import subprocess
import time
from pathlib import Path

APP = Path(__file__).resolve().parents[1]
OUTPUT = APP / "build/ios"
BINARY = OUTPUT / "iphonesimulator/Runner.app"


def sim(*args):
    return subprocess.check_output(["xcrun", "simctl", *args], text=True).strip()


def main():
    runtimes = json.loads(sim("list", "devices", "available", "-j"))["devices"]
    phones = [device for runtime, devices in runtimes.items() if ".iOS-" in runtime
              for device in devices if device["name"].startswith("iPhone")]
    if not phones:
        raise SystemExit("This Mac has no available iPhone simulator. Install an iOS runtime in Xcode.")
    phone = next((d for d in phones if d["state"] == "Booted"), phones[0])
    udid = phone["udid"]
    bundle = plistlib.loads((BINARY / "Info.plist").read_bytes())["CFBundleIdentifier"]
    print(f"Launching {bundle} on {phone['name']}", flush=True)
    sim("bootstatus", udid, "-b")
    sim("install", udid, str(BINARY))
    launch = sim("launch", udid, bundle)
    pid = launch.rsplit(": ", 1)[-1]
    if not pid.isdecimal():
        raise SystemExit(f"Unexpected simulator launch response: {launch}")
    time.sleep(10)
    sim("io", udid, "screenshot", str(OUTPUT / "otd-startup.png"))
    subprocess.run(["kill", "-0", pid], check=True)
    print("Simulator process survived startup. Inspect otd-startup.png for rendering issues.")


if __name__ == "__main__":
    main()
