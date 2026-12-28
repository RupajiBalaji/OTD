@echo off
setlocal EnableExtensions DisableDelayedExpansion
set "failures=0"
set "summary="
pushd "%~dp0" || exit /b 1
call :check . "Shared design" node tool\sync-today.mjs --check
call :check web "Web lint" npm.cmd run lint
call :check web "Web build" npm.cmd run build
call :check app "Flutter analysis" flutter.bat analyze --no-pub
call :check app "Flutter tests" flutter.bat test --no-pub
call :check app "Android debug APK" flutter.bat build apk --debug --no-pub
call :check AI-FASHION-OTD "API typecheck" npm.cmd run typecheck
call :check AI-FASHION-OTD "API tests" npm.cmd test
call :check AI-FASHION-OTD\ai-service "Recognition tests" python -m unittest discover -s tests
echo.
echo OTD local verification
echo %summary%
echo Failed or blocked checks: %failures% of 9
echo iOS, visual checks and live account sync require separate verification.
popd
exit /b %failures%

:check
echo.
echo Running %~2
pushd "%~1" || goto failed
call %3 %4 %5 %6 %7 %8 %9
if errorlevel 1 goto commandFailed
popd
set "summary=%summary% [PASS] %~2"
exit /b 0

:commandFailed
popd
:failed
set /a failures+=1 >nul
set "summary=%summary% [FAIL] %~2"
exit /b 1
