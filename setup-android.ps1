# Run from Windows PowerShell. The SDK setup wizard handles package selection.
$ErrorActionPreference = 'Stop'
$studio = Join-Path $env:ProgramFiles 'Android\Android Studio\bin\studio64.exe'
$sdk = @($env:ANDROID_HOME, $env:ANDROID_SDK_ROOT, "$env:LOCALAPPDATA\Android\Sdk") |
    Where-Object { $_ -and (Test-Path -LiteralPath "$_\platform-tools\adb.exe") } |
    Select-Object -First 1
if (-not $sdk -and -not (Test-Path -LiteralPath $studio)) {
    $name = 'android-studio-rabbit3-patch1-windows.exe'
    $url = "https://edgedl.me.gvt1.com/android/studio/install/2026.2.3.7/$name"
    $expected = '9ef514569296ee67fa9e649d519f9717db126817ece2ea0b33c11d755b87b7d9'
    $file = Join-Path $env:USERPROFILE "Downloads\$name"
    if (-not (Test-Path -LiteralPath $file)) {
        $file = Join-Path $env:TEMP $name
        if (-not (Test-Path -LiteralPath $file)) {
            $partial = "$file.$([guid]::NewGuid()).part"
            curl.exe --fail --location --proto '=https' --proto-redir '=https' --retry 2 --output $partial $url
            if ($LASTEXITCODE -ne 0) { throw 'Android Studio download failed.' }
            if ((Get-FileHash -LiteralPath $partial).Hash -ne $expected) { throw 'Download checksum mismatch.' }
            Move-Item -LiteralPath $partial -Destination $file
        }
    }
    if ((Get-FileHash -LiteralPath $file).Hash -ne $expected) { throw 'Installer checksum mismatch.' }
    $signature = Get-AuthenticodeSignature -FilePath $file
    if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'Google LLC') {
        throw 'Unable to verify the Google installer signature.'
    }
    $installer = Start-Process -FilePath $file -WindowStyle Normal -Wait -PassThru
    if ($installer.ExitCode -ne 0) { throw "Installer exited with $($installer.ExitCode)" }
}
if (-not $sdk) {
    if ((Test-Path -LiteralPath $studio) -and -not (Get-Process -Name studio64 -ErrorAction SilentlyContinue)) {
        Start-Process -FilePath $studio -WindowStyle Normal
    }
    $location = Read-Host 'Finish SDK Manager setup including platform tools and command-line tools. Enter SDK path or press Enter for the default'
    $sdk = if ($location.Trim()) { $location.Trim().Trim('"') } else { "$env:LOCALAPPDATA\Android\Sdk" }
}
if (-not (Test-Path -LiteralPath "$sdk\platform-tools\adb.exe")) { throw "Android platform tools missing in $sdk" }
$env:ANDROID_HOME = $sdk
function Invoke-OtdFlutter {
    & flutter.bat @args
    if ($LASTEXITCODE -ne 0) { throw "Flutter failed: $args" }
}
Push-Location -LiteralPath "$PSScriptRoot\app"
try {
    Invoke-OtdFlutter config --android-sdk $sdk
    Invoke-OtdFlutter doctor --android-licenses
    Invoke-OtdFlutter doctor -v
    Invoke-OtdFlutter pub get
    Invoke-OtdFlutter analyze
    Invoke-OtdFlutter test
    Invoke-OtdFlutter build apk --debug
} finally {
    Pop-Location
}
