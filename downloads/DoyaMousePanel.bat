@echo off
chcp 65001 >nul 2>&1
title Doya Mouse Panel v1.1
setlocal EnableExtensions DisableDelayedExpansion

rem ======================================================================
rem   DOYA MOUSE PANEL v1.1
rem   Free mouse tweaking tool by Doya Tweaks  -  doyatweaks.store
rem
rem   - Before it changes anything it saves your current mouse settings,
rem     so "Restore my old settings" puts them back.
rem   - It downloads nothing and installs no drivers.
rem ======================================================================

rem ---- must run as administrator: ask for it if we do not have it ----
net session >nul 2>&1
if errorlevel 1 goto elevate
goto setup

:elevate
echo(
echo   Doya Mouse Panel needs administrator rights. Click Yes on the next window.
powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs" >nul 2>&1
exit /b

:setup
set "ROOT=%SystemDrive%\DoyaTweaks\MousePanel"
set "BK_MOUSE=%ROOT%\backup-mouse.reg"
set "BK_CLASS=%ROOT%\backup-mouclass.reg"
set "BK_USB=%ROOT%\backup-usb.txt"
if not exist "%ROOT%" mkdir "%ROOT%" >nul 2>&1

rem ---- colours ----
for /f %%a in ('echo prompt $E ^| cmd') do set "ESC=%%a"
set "C=%ESC%[96m"
set "D=%ESC%[36m"
set "W=%ESC%[97m"
set "G=%ESC%[90m"
set "OK=%ESC%[92m"
set "BAD=%ESC%[91m"
set "Y=%ESC%[93m"
set "X=%ESC%[0m"
mode con: cols=128 lines=36 >nul 2>&1

rem ---- power setting ids: USB settings > USB selective suspend ----
set "SUB_USB=2a737441-1930-4402-8d77-b2bebba308a3"
set "USB_SUSPEND=48e6b7a6-50f5-4782-a5d4-53bb8f07e226"

rem ---- save the current settings once, the first time the panel runs ----
if not exist "%BK_MOUSE%" reg export "HKCU\Control Panel\Mouse" "%BK_MOUSE%" /y >nul 2>&1
if not exist "%BK_CLASS%" reg export "HKLM\SYSTEM\CurrentControlSet\Services\mouclass\Parameters" "%BK_CLASS%" /y >nul 2>&1

:main
cls
echo(
echo     %C%▄▄▄▄▄▄▄▄▄▄%X%   %C%▄▄▄▄▄▄▄▄▄▄▄%X%  %C%▄%X%         %C%▄%X%  %C%▄▄▄▄▄▄▄▄▄▄▄%X%       %C%▄▄%X%       %C%▄▄%X%  %C%▄▄▄▄▄▄▄▄▄▄▄%X%  %C%▄%X%         %C%▄%X%  %C%▄▄▄▄▄▄▄▄▄▄▄%X%  %C%▄▄▄▄▄▄▄▄▄▄▄%X%
echo    %C%▐%X%%D%░░░░░░░░░░%X%%C%▌%X% %C%▐%X%%D%░░░░░░░░░░░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░░░░░░░░░░░%X%%C%▌%X%     %C%▐%X%%D%░░%X%%C%▌%X%     %C%▐%X%%D%░░%X%%C%▌▐%X%%D%░░░░░░░░░░░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░░░░░░░░░░░%X%%C%▌▐%X%%D%░░░░░░░░░░░%X%%C%▌%X%
echo    %C%▐%X%%D%░%X%%C%█▀▀▀▀▀▀▀█%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%█▀▀▀▀▀▀▀█%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%█▀▀▀▀▀▀▀█%X%%D%░%X%%C%▌%X%     %C%▐%X%%D%░%X%%C%▌%X%%D%░%X%%C%▌%X%   %C%▐%X%%D%░%X%%C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%█▀▀▀▀▀▀▀█%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%█▀▀▀▀▀▀▀▀▀%X% %C%▐%X%%D%░%X%%C%█▀▀▀▀▀▀▀▀▀%X%
echo    %C%▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌%X%     %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X% %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%          %C%▐%X%%D%░%X%%C%▌%X%
echo    %C%▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%█▄▄▄▄▄▄▄█%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%█▄▄▄▄▄▄▄█%X%%D%░%X%%C%▌%X%     %C%▐%X%%D%░%X%%C%▌%X% %C%▐%X%%D%░%X%%C%▐%X%%D%░%X%%C%▌%X% %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%█▄▄▄▄▄▄▄▄▄%X% %C%▐%X%%D%░%X%%C%█▄▄▄▄▄▄▄▄▄%X%
echo    %C%▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░░░░░░░░░░░%X%%C%▌▐%X%%D%░░░░░░░░░░░%X%%C%▌%X%     %C%▐%X%%D%░%X%%C%▌%X%  %C%▐%X%%D%░%X%%C%▌%X%  %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░░░░░░░░░░░%X%%C%▌▐%X%%D%░░░░░░░░░░░%X%%C%▌%X%
echo    %C%▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌%X% %C%▀▀▀▀█%X%%D%░%X%%C%█▀▀▀▀%X% %C%▐%X%%D%░%X%%C%█▀▀▀▀▀▀▀█%X%%D%░%X%%C%▌%X%     %C%▐%X%%D%░%X%%C%▌%X%   %C%▀%X%   %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌%X% %C%▀▀▀▀▀▀▀▀▀█%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%█▀▀▀▀▀▀▀▀▀%X%
echo    %C%▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌%X%     %C%▐%X%%D%░%X%%C%▌%X%     %C%▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌%X%     %C%▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌%X%          %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%▌%X%
echo    %C%▐%X%%D%░%X%%C%█▄▄▄▄▄▄▄█%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%█▄▄▄▄▄▄▄█%X%%D%░%X%%C%▌%X%     %C%▐%X%%D%░%X%%C%▌%X%     %C%▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌%X%     %C%▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%█▄▄▄▄▄▄▄█%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%█▄▄▄▄▄▄▄█%X%%D%░%X%%C%▌%X% %C%▄▄▄▄▄▄▄▄▄█%X%%D%░%X%%C%▌▐%X%%D%░%X%%C%█▄▄▄▄▄▄▄▄▄%X%
echo    %C%▐%X%%D%░░░░░░░░░░%X%%C%▌%X% %C%▐%X%%D%░░░░░░░░░░░%X%%C%▌%X%     %C%▐%X%%D%░%X%%C%▌%X%     %C%▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌%X%     %C%▐%X%%D%░%X%%C%▌%X%       %C%▐%X%%D%░%X%%C%▌▐%X%%D%░░░░░░░░░░░%X%%C%▌▐%X%%D%░░░░░░░░░░░%X%%C%▌▐%X%%D%░░░░░░░░░░░%X%%C%▌▐%X%%D%░░░░░░░░░░░%X%%C%▌%X%
echo     %C%▀▀▀▀▀▀▀▀▀▀%X%   %C%▀▀▀▀▀▀▀▀▀▀▀%X%       %C%▀%X%       %C%▀%X%         %C%▀%X%       %C%▀%X%         %C%▀%X%  %C%▀▀▀▀▀▀▀▀▀▀▀%X%  %C%▀▀▀▀▀▀▀▀▀▀▀%X%  %C%▀▀▀▀▀▀▀▀▀▀▀%X%  %C%▀▀▀▀▀▀▀▀▀▀▀%X%
echo    
echo(
echo    %G%------------------------------------------------------------------------------------------------------------------------%X%
echo                                              %G%MOUSE PANEL v1.1  -  doyatweaks.store%X%
echo(
echo(
echo                         %C%[1]%X% %W%Mouse Acceleration%X%        %C%[2]%X% %W%Extra Tweaks%X%        %C%[3]%X% %W%Mouse Data Queue Size%X%
echo(
echo                                   %C%[4]%X% %W%USB Power Saving%X%                %C%[5]%X% %W%Polling Rate%X%
echo(
echo                                   %C%[S]%X% %W%Show My Settings%X%                %C%[R]%X% %W%Restore Old Settings%X%
echo(
echo(
echo                              %C%[D]%X% %G%Discord%X%     %C%[U]%X% %G%Doya Tweaks Ultimate%X%     %C%[Y]%X% %G%YouTube%X%     %C%[Q]%X% %G%Quit%X%
echo(
echo    %G%------------------------------------------------------------------------------------------------------------------------%X%
echo(
set "choice="
set /p "choice=   %W%Choose an option:%X% "
if /i "%choice%"=="1" goto accel
if /i "%choice%"=="2" goto extras
if /i "%choice%"=="3" goto queue
if /i "%choice%"=="4" goto usb
if /i "%choice%"=="5" goto polling
if /i "%choice%"=="s" goto show
if /i "%choice%"=="r" goto restore
if /i "%choice%"=="d" start "" "https://discord.gg/P7uMYQFjuc" & goto main
if /i "%choice%"=="y" start "" "https://www.youtube.com/channel/UCacli-RSMIHSnTvIhrsFC2A" & goto main
if /i "%choice%"=="u" start "" "https://doyatweaks.store/ultimate/" & goto main
if /i "%choice%"=="q" exit /b
goto main


rem ======================================================================
rem   [1]  1:1 MOUSE AIM
rem   Windows "Enhance pointer precision" off: the crosshair moves the same
rem   distance no matter how fast you move the mouse.
rem ======================================================================
:accel
cls
echo(
echo   %W%1:1 Mouse Aim%X%
echo   %G%Turns off mouse acceleration ("Enhance pointer precision") so the same hand%X%
echo   %G%movement always moves the crosshair the same distance.%X%
echo(
echo   %G%It also sets the Windows pointer speed to the middle notch (6 of 11), the only%X%
echo   %G%notch where Windows passes mouse movement through untouched. If your pointer%X%
echo   %G%feels slower or faster afterwards, change the DPI in your mouse software.%X%
echo(
call :ask "Apply 1:1 Mouse Aim"
if errorlevel 1 goto main
echo(
call :set_sz    "MouseSpeed"       "0"
call :set_sz    "MouseThreshold1"  "0"
call :set_sz    "MouseThreshold2"  "0"
call :set_sz    "MouseSensitivity" "10"
rem a straight line for both curves, used by games that still read them
reg add "HKCU\Control Panel\Mouse" /v "SmoothMouseXCurve" /t REG_BINARY /d "0000000000000000c0cc0c0000000000809919000000000040662600000000000033330000000000" /f >nul 2>&1
reg add "HKCU\Control Panel\Mouse" /v "SmoothMouseYCurve" /t REG_BINARY /d "0000000000000000000038000000000000007000000000000000a800000000000000e00000000000" /f >nul 2>&1
call :refresh
echo   %OK%Done.%X% Mouse acceleration is off.
echo   %G%Sign out and back in (or restart) so every game picks it up.%X%
goto back


rem ======================================================================
rem   [2]  EXTRA MOUSE TWEAKS
rem ======================================================================
:extras
cls
echo(
echo   %W%Extra Mouse Tweaks%X%
echo   %G%  - No pointer trails%X%
echo   %G%  - No "snap to the default button" in dialogs%X%
echo   %G%  - Hover pop-ups and menus open almost at once (hover time 400 ms to 20 ms)%X%
echo   %G%  - A window no longer comes to the front just because the pointer is over it%X%
echo   %G%  - No pointer beep%X%
echo(
call :ask "Apply the extra tweaks"
if errorlevel 1 goto main
echo(
call :set_sz    "MouseTrails"          "0"
call :set_sz    "SnapToDefaultButton"  "0"
call :set_sz    "MouseHoverTime"       "20"
call :set_sz    "Beep"                 "No"
call :set_sz    "ExtendedSounds"       "No"
reg add "HKCU\Control Panel\Mouse" /v "ActiveWindowTracking" /t REG_DWORD /d 0 /f >nul 2>&1
call :refresh
echo   %OK%Done.%X% The extra tweaks are on.
goto back


rem ======================================================================
rem   [3]  MOUSE DATA QUEUE SIZE
rem   How many mouse reports Windows keeps waiting. The Windows value is 100.
rem ======================================================================
:queue
cls
echo(
echo   %W%Mouse Data Queue Size%X%   %Y%Advanced%X%
echo   %G%This is how many mouse movements Windows keeps in line when it is busy.%X%
echo   %G%Windows uses 100. Some players set it lower; there is no proof it lowers%X%
echo   %G%input delay, and a value that is too low can make the mouse skip when the%X%
echo   %G%PC is under load. If the mouse ever stutters, come back and pick 100.%X%
echo(
call :queue_now
echo(
echo      %C%[1]%X% 100   %G%Windows default%X%
echo      %C%[2]%X% 50    %G%A careful step down%X%
echo      %C%[3]%X% 32
echo      %C%[4]%X% 20
echo      %C%[5]%X% 14    %G%The lowest this panel offers%X%
echo      %C%[B]%X% Back
echo(
set "q="
set /p "q=     Choose a size: "
set "size="
if "%q%"=="1" set "size=100"
if "%q%"=="2" set "size=50"
if "%q%"=="3" set "size=32"
if "%q%"=="4" set "size=20"
if "%q%"=="5" set "size=14"
if not defined size goto main
reg add "HKLM\SYSTEM\CurrentControlSet\Services\mouclass\Parameters" /v "MouseDataQueueSize" /t REG_DWORD /d %size% /f >nul 2>&1
if errorlevel 1 (echo   %BAD%Could not change it.%X%) else (echo   %OK%Done.%X% Queue size is now %size%. %G%Restart your PC to make it count.%X%)
goto back

:queue_now
set "now=100 (Windows default)"
for /f "tokens=3" %%v in ('reg query "HKLM\SYSTEM\CurrentControlSet\Services\mouclass\Parameters" /v MouseDataQueueSize 2^>nul ^| find "REG_DWORD"') do set /a "now=%%v"
echo   %W%Right now:%X% %now%
exit /b 0


rem ======================================================================
rem   [4]  USB POWER SAVING OFF
rem   USB selective suspend lets Windows put a USB device to sleep. Off means
rem   the mouse never has to wake up. Changed on the power plan in use.
rem ======================================================================
:usb
cls
echo(
echo   %W%USB Power Saving Off%X%
echo   %G%Windows can put USB devices to sleep to save power, and a mouse that has to%X%
echo   %G%wake up can lag for a moment. This turns that off on your current power plan.%X%
echo   %G%A laptop on battery uses slightly more power.%X%
echo(
call :ask "Turn USB power saving off"
if errorlevel 1 goto main
echo(
rem remember the old values once, so Restore can put them back
if not exist "%BK_USB%" powercfg /qh scheme_current %SUB_USB% %USB_SUSPEND% > "%BK_USB%" 2>nul
powercfg -setacvalueindex scheme_current %SUB_USB% %USB_SUSPEND% 0 >nul 2>&1
powercfg -setdcvalueindex scheme_current %SUB_USB% %USB_SUSPEND% 0 >nul 2>&1
powercfg -setactive scheme_current >nul 2>&1
if errorlevel 1 (echo   %BAD%Could not change the power plan.%X%) else (echo   %OK%Done.%X% USB power saving is off on your current power plan.)
goto back


rem ======================================================================
rem   [5]  POLLING RATE
rem   This panel does not install a polling rate driver. Driver "overclocks"
rem   need an unsigned driver and Windows protections switched off.
rem ======================================================================
:polling
cls
echo(
echo   %W%Polling Rate%X%
echo   %G%Polling rate is how many times a second your mouse reports to the PC%X%
echo   %G%(1000 Hz = once every millisecond).%X%
echo(
echo   %W%How to set it the safe way%X%
echo   %G%  1. Open your mouse's own software (Logitech G HUB, Razer Synapse, SteelSeries GG,%X%
echo   %G%     Glorious Core, or the web app for your mouse).%X%
echo   %G%  2. Set "Polling rate" or "Report rate" to 1000 Hz. Only go higher (2000 to 8000)%X%
echo   %G%     if the mouse supports it and your FPS stays well above your polling rate.%X%
echo   %G%  3. Plug the mouse straight into a USB port on the back of the PC, not a hub.%X%
echo(
echo   %W%Why this panel does not "overclock" it%X%
echo   %G%  Forcing a higher rate needs an unsigned USB driver and Windows security features%X%
echo   %G%  switched off. That can break USB devices and trips some anti-cheats, so it is%X%
echo   %G%  left out on purpose.%X%
echo(
echo      %C%[1]%X% Open Windows mouse settings      %C%[B]%X% Back
echo(
set "p="
set /p "p=     Choose an option: "
if "%p%"=="1" start "" main.cpl
goto main


rem ======================================================================
rem   [S]  SHOW MY SETTINGS
rem ======================================================================
:show
cls
echo(
echo   %W%Your mouse settings right now%X%
echo(
call :show_one "MouseSpeed"          "Acceleration (0 = off)        "
call :show_one "MouseThreshold1"     "Threshold 1 (0 = off)         "
call :show_one "MouseThreshold2"     "Threshold 2 (0 = off)         "
call :show_one "MouseSensitivity"    "Pointer speed (10 = middle)   "
call :show_one "MouseHoverTime"      "Hover time in ms              "
call :show_one "MouseTrails"         "Pointer trails (0 = off)      "
call :show_one "SnapToDefaultButton" "Snap to button (0 = off)      "
echo(
call :queue_now
echo(
echo   %G%USB power saving on your current power plan (0x00000000 = off):%X%
powercfg /qh scheme_current %SUB_USB% %USB_SUSPEND% 2>nul | findstr /i "0x0000000"
goto back

:show_one
set "val=(not set)"
for /f "tokens=2,*" %%a in ('reg query "HKCU\Control Panel\Mouse" /v %~1 2^>nul ^| find "REG_"') do set "val=%%b"
echo   %G%%~2%X% %W%%val%%X%
exit /b 0


rem ======================================================================
rem   [R]  RESTORE MY OLD SETTINGS
rem   Puts back the mouse settings that were saved the first time the panel ran.
rem ======================================================================
:restore
cls
echo(
echo   %W%Restore my old settings%X%
echo   %G%Puts back the mouse settings this panel saved the first time you opened it,%X%
echo   %G%sets the data queue size back, and turns USB power saving back on.%X%
echo(
call :ask "Restore everything"
if errorlevel 1 goto main
echo(
if exist "%BK_MOUSE%" (
  reg import "%BK_MOUSE%" >nul 2>&1
  echo   %OK%Mouse settings restored.%X%
) else (
  echo   %Y%No saved settings were found, so Windows defaults are used.%X%
  call :set_sz "MouseSpeed"       "1"
  call :set_sz "MouseThreshold1"  "6"
  call :set_sz "MouseThreshold2"  "10"
  call :set_sz "MouseSensitivity" "10"
  call :set_sz "MouseHoverTime"   "400"
)
rem the queue size: back to what was saved; if nothing was saved the value did not exist, so remove ours
reg delete "HKLM\SYSTEM\CurrentControlSet\Services\mouclass\Parameters" /v "MouseDataQueueSize" /f >nul 2>&1
if exist "%BK_CLASS%" reg import "%BK_CLASS%" >nul 2>&1
echo   %OK%Data queue size restored.%X%
rem USB selective suspend: Windows default is on (1) for both plugged in and battery
powercfg -setacvalueindex scheme_current %SUB_USB% %USB_SUSPEND% 1 >nul 2>&1
powercfg -setdcvalueindex scheme_current %SUB_USB% %USB_SUSPEND% 1 >nul 2>&1
powercfg -setactive scheme_current >nul 2>&1
echo   %OK%USB power saving is back on.%X%
call :refresh
echo(
echo   %G%Sign out and back in (or restart) to finish.%X%
goto back


rem ======================================================================
rem   helpers
rem ======================================================================

rem  call :set_sz "Name" "Value"   - one text value under the mouse key
:set_sz
reg add "HKCU\Control Panel\Mouse" /v "%~1" /t REG_SZ /d "%~2" /f >nul 2>&1
if errorlevel 1 (echo   %BAD%Could not set %~1%X%) else (echo   %G%%~1 = %~2%X%)
exit /b 0

rem  tells Windows to read the mouse settings again without a restart
:refresh
rundll32.exe user32.dll,UpdatePerUserSystemParameters >nul 2>&1
exit /b 0

rem  call :ask "Question"   - sets errorlevel 0 for yes, 1 for no
:ask
set "yn="
set /p "yn=  %~1? (Y/N): "
if /i "%yn%"=="y" exit /b 0
exit /b 1

:back
echo(
echo   %G%Press any key to go back.%X%
pause >nul
goto main
