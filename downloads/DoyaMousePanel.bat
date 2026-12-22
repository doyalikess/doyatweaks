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
rem   - It downloads nothing by itself. Only if you pick Polling Rate > Overclock
rem     does it fetch hidusbf from its official GitHub, and it checks the file first.
rem   - The polling rate test at the bottom of this file is PowerShell.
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
mode con: cols=100 lines=36 >nul 2>&1

rem ---- power setting ids: USB settings > USB selective suspend ----
set "SUB_USB=2a737441-1930-4402-8d77-b2bebba308a3"
set "USB_SUSPEND=48e6b7a6-50f5-4782-a5d4-53bb8f07e226"

rem ---- save the current settings once, the first time the panel runs ----
if not exist "%BK_MOUSE%" reg export "HKCU\Control Panel\Mouse" "%BK_MOUSE%" /y >nul 2>&1
if not exist "%BK_CLASS%" reg export "HKLM\SYSTEM\CurrentControlSet\Services\mouclass\Parameters" "%BK_CLASS%" /y >nul 2>&1

:main
cls
echo(
echo         %C%▓█████▄%X%  %D%▒%X%%C%█████%X% %C%▓██%X%   %C%██▓%X% %C%▄▄▄%X%          %C%███▄%X% %C%▄███▓%X% %D%▒%X%%C%█████%X%   %C%█%X%    %C%██%X%   %C%██████%X% %C%▓█████%X%
echo         %D%▒%X%%C%██▀%X% %C%██▌%X%%D%▒%X%%C%██%X%%D%▒%X%  %C%██%X%%D%▒▒%X%%C%██%X%  %C%██%X%%D%▒▒%X%%C%████▄%X%       %C%▓██%X%%D%▒%X%%C%▀█▀%X% %C%██%X%%D%▒▒%X%%C%██%X%%D%▒%X%  %C%██%X%%D%▒%X% %C%██%X%  %C%▓██%X%%D%▒▒%X%%C%██%X%    %D%▒%X% %C%▓█%X%   %C%▀%X%
echo         %G%░%X%%C%██%X%   %C%█▌%X%%D%▒%X%%C%██%X%%G%░%X%  %C%██%X%%D%▒%X% %D%▒%X%%C%██%X% %C%██%X%%G%░%X%%D%▒%X%%C%██%X%  %C%▀█▄%X%     %C%▓██%X%    %C%▓██%X%%G%░%X%%D%▒%X%%C%██%X%%G%░%X%  %C%██%X%%D%▒%X%%C%▓██%X%  %D%▒%X%%C%██%X%%G%░░%X% %C%▓██▄%X%   %D%▒%X%%C%███%X%
echo         %G%░%X%%C%▓█▄%X%   %C%▌%X%%D%▒%X%%C%██%X%   %C%██%X%%G%░%X% %G%░%X% %C%▐██▓%X%%G%░░%X%%C%██▄▄▄▄██%X%    %D%▒%X%%C%██%X%    %D%▒%X%%C%██%X% %D%▒%X%%C%██%X%   %C%██%X%%G%░%X%%C%▓▓█%X%  %G%░%X%%C%██%X%%G%░%X%  %D%▒%X%   %C%██%X%%D%▒▒%X%%C%▓█%X%  %C%▄%X%
echo         %G%░%X%%D%▒%X%%C%████▓%X% %G%░%X% %C%████▓%X%%D%▒%X%%G%░%X% %G%░%X% %C%██%X%%D%▒%X%%C%▓%X%%G%░%X% %C%▓█%X%   %C%▓██%X%%D%▒%X%   %D%▒%X%%C%██%X%%D%▒%X%   %G%░%X%%C%██%X%%D%▒%X%%G%░%X% %C%████▓%X%%D%▒%X%%G%░%X%%D%▒▒%X%%C%█████▓%X% %D%▒%X%%C%██████%X%%D%▒▒%X%%G%░%X%%D%▒%X%%C%████%X%%D%▒%X%
echo          %D%▒▒%X%%C%▓%X%  %D%▒%X% %G%░%X% %D%▒%X%%G%░%X%%D%▒%X%%G%░%X%%D%▒%X%%G%░%X%   %C%██%X%%D%▒▒▒%X%  %D%▒▒%X%   %C%▓%X%%D%▒%X%%C%█%X%%G%░%X%   %G%░%X% %D%▒%X%%G%░%X%   %G%░%X%  %G%░░%X% %D%▒%X%%G%░%X%%D%▒%X%%G%░%X%%D%▒%X%%G%░%X% %G%░%X%%D%▒%X%%C%▓%X%%D%▒%X% %D%▒%X% %D%▒%X% %D%▒%X% %D%▒%X%%C%▓%X%%D%▒%X% %D%▒%X% %G%░░░%X% %D%▒%X%%G%░%X% %G%░%X%
echo          %G%░%X% %D%▒%X%  %D%▒%X%   %G%░%X% %D%▒%X% %D%▒%X%%G%░%X% %C%▓██%X% %G%░%X%%D%▒%X%%G%░%X%   %D%▒%X%   %D%▒▒%X% %G%░%X%   %G%░%X%  %G%░%X%      %G%░%X%  %G%░%X% %D%▒%X% %D%▒%X%%G%░%X% %G%░░%X%%D%▒%X%%G%░%X% %G%░%X% %G%░%X% %G%░%X% %G%░%X%%D%▒%X%  %G%░%X% %G%░%X% %G%░%X% %G%░%X%  %G%░%X%
echo          %G%░%X% %G%░%X%  %G%░%X% %G%░%X% %G%░%X% %G%░%X% %D%▒%X%  %D%▒%X% %D%▒%X% %G%░░%X%    %G%░%X%   %D%▒%X%      %G%░%X%      %G%░%X%   %G%░%X% %G%░%X% %G%░%X% %D%▒%X%   %G%░░░%X% %G%░%X% %G%░%X% %G%░%X%  %G%░%X%  %G%░%X%     %G%░%X%
echo            %G%░%X%        %G%░%X% %G%░%X%  %G%░%X% %G%░%X%           %G%░%X%  %G%░%X%          %G%░%X%       %G%░%X% %G%░%X%     %G%░%X%           %G%░%X%     %G%░%X%  %G%░%X%
echo          %G%░%X%               %G%░%X% %G%░%X%
echo(
echo    %G%--------------------------------------------------------------------------------------------%X%
echo                                %G%MOUSE PANEL v1.1  -  doyatweaks.store%X%
echo(
echo(
echo            %C%[1]%X% %W%Mouse Acceleration%X%       %C%[2]%X% %W%Extra Tweaks%X%       %C%[3]%X% %W%Mouse Data Queue Size%X%
echo(
echo                      %C%[4]%X% %W%USB Power Saving%X%              %C%[5]%X% %W%Polling Rate%X%
echo(
echo                      %C%[S]%X% %W%Show My Settings%X%              %C%[R]%X% %W%Restore Old Settings%X%
echo(
echo(
echo                  %C%[D]%X% %G%Discord%X%    %C%[U]%X% %G%Doya Tweaks Ultimate%X%    %C%[Y]%X% %G%YouTube%X%    %C%[Q]%X% %G%Quit%X%
echo(
echo    %G%--------------------------------------------------------------------------------------------%X%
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
rem   [1] a live test that counts the reports your mouse really sends
rem   [2] opens your mouse's own software, where the rate is set
rem   [3] hidusbf overclock: downloaded from its official GitHub (one pinned
rem       version, fingerprint checked), then its own setup is opened.
rem ======================================================================
:polling
cls
echo(
echo   %W%Polling Rate%X%
echo   %G%How many times a second your mouse reports to the PC. 1000 Hz = once every millisecond.%X%
echo(
echo      %C%[1]%X% %W%Test my polling rate%X%        %G%A live meter: move the mouse and see the real Hz%X%
echo      %C%[2]%X% %W%Open my mouse software%X%      %G%G HUB, Synapse, SteelSeries GG or iCUE, where you set it%X%
echo      %C%[3]%X% %W%Overclock it (hidusbf)%X%      %Y%Advanced%X% %G%- for mice without a software setting%X%
echo      %C%[B]%X% Back
echo(
set "p="
set /p "p=     Choose an option: "
if "%p%"=="1" goto poll_test
if "%p%"=="2" goto poll_software
if "%p%"=="3" goto poll_oc
goto main

:poll_test
cls
echo(
echo   %W%Polling Rate Test%X%
echo   %G%A small window opens. Move your mouse fast in big circles for a few seconds.%X%
echo   %G%It shows the rate your mouse really sends. Close the window when you are done.%X%
echo(
set "DOYA_SELF=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:DOYA_SELF); iex $t.Substring($t.LastIndexOf('<#DOYA_POLL_TEST#>'))"
if errorlevel 1 echo   %BAD%The test window could not start.%X%
goto back

:poll_software
cls
echo(
echo   %W%Open my mouse software%X%
echo(
set "found="
call :try_open "%ProgramFiles%\LGHUB\lghub.exe" "Logitech G HUB"
call :try_open "%ProgramFiles%\LGHUB\system_tray\lghub_system_tray.exe" "Logitech G HUB"
call :try_open "%ProgramFiles%\Razer\RazerAppEngine\RazerAppEngine.exe" "Razer Synapse"
call :try_open "%ProgramFiles(x86)%\Razer\Synapse3\WPFUI\Framework\Razer Synapse 3 Host\Razer Synapse 3.exe" "Razer Synapse 3"
call :try_open "%ProgramFiles%\SteelSeries\GG\SteelSeriesGG.exe" "SteelSeries GG"
call :try_open "%ProgramFiles%\Corsair\Corsair iCUE5 Software\iCUE.exe" "Corsair iCUE"
call :try_open "%ProgramFiles%\Corsair\CORSAIR iCUE 4 Software\iCUE.exe" "Corsair iCUE"
if defined found (
  echo   %OK%Opened %found%.%X%
  echo   %G%Find "Polling rate" or "Report rate" and set it to 1000 Hz. Only go higher%X%
  echo   %G%if your mouse supports it and your FPS stays well above the rate.%X%
) else (
  echo   %Y%No mouse software found.%X%
  echo   %G%Open your mouse brand's app from the Start menu, or its web app.%X%
  echo   %G%Many mice from Glorious, Pulsar, Lamzu and others are set up in the browser.%X%
  echo   %G%If your mouse has no software, option [3] is the only way to change the rate.%X%
)
goto back

:try_open
if defined found exit /b 0
if exist "%~1" (
  start "" "%~1"
  set "found=%~2"
)
exit /b 0

:poll_oc
cls
echo(
echo   %W%Overclock the polling rate with hidusbf%X%   %Y%Advanced%X%
echo(
echo   %G%hidusbf is a free USB filter driver by LordOfMice that can force a higher rate%X%
echo   %G%on mice that have no setting for it. Read this first:%X%
echo(
echo   %Y%  - Valorant (Vanguard) and FACEIT can refuse to start while it is installed.%X%
echo   %Y%  - Going above 125 Hz on slow mice needs Memory Integrity turned off in%X%
echo   %Y%    Windows Security, which lowers your PC's protection.%X%
echo   %Y%  - Cheap 2.4 GHz wireless mice often STOP WORKING with it. Use it on a wired%X%
echo   %Y%    mouse, or a brand gaming mouse that has no rate setting in its software.%X%
echo   %Y%  - If your mouse stops working, plug in another mouse and use [2] Undo.%X%
echo   %G%  - If your mouse software can set the rate, use that instead.%X%
echo(
echo      %C%[1]%X% %W%Download and open hidusbf%X%   %G%from its official GitHub, file checked before use%X%
echo      %C%[2]%X% %W%Undo it%X%                     %G%removes the hidusbf filter, for a mouse that stopped working%X%
echo      %C%[3]%X% %W%Open the official hidusbf page%X%
echo      %C%[B]%X% Back
echo(
set "p="
set /p "p=     Choose an option: "
if "%p%"=="1" goto hid_get
if "%p%"=="2" goto hid_undo
if "%p%"=="3" start "" "https://github.com/LordOfMice/hidusbf"
goto main

:hid_get
cls
echo(
call :ask "Download hidusbf from github.com/LordOfMice and open its setup"
if errorlevel 1 goto main
echo(
set "HID=%ROOT%\hidusbf"
set "HID_ZIP=%HID%\hidusbf.zip"
rem the official zip, pinned to one exact version so the file can never be swapped
set "HID_URL=https://raw.githubusercontent.com/LordOfMice/hidusbf/8bfc7608d9a22e6adeaf35fb125d19da858af83a/hidusbf.zip"
set "HID_SHA=F895C5935C6363AFA00B20557B6096CEF2B29DAA97C1B399DCEB85E5AF855229"
if not exist "%HID%" mkdir "%HID%" >nul 2>&1
call :hid_check
if "%hid_ok%"=="1" goto hid_open
echo   %G%Downloading from GitHub...%X%
curl -L --fail -s -o "%HID_ZIP%" "%HID_URL%"
if errorlevel 1 (
  echo   %BAD%The download failed.%X% %G%Check your internet, or get it from the official page.%X%
  goto back
)
call :hid_check
if not "%hid_ok%"=="1" (
  del /q "%HID_ZIP%" >nul 2>&1
  echo   %BAD%The downloaded file is not the expected one, so it was deleted and not opened.%X%
  echo   %G%Get hidusbf from the official page instead: option [3].%X%
  goto back
)
:hid_open
echo   %OK%File checked.%X% %G%Unpacking...%X%
powershell -NoProfile -Command "Expand-Archive -LiteralPath $env:HID_ZIP -DestinationPath $env:HID -Force" >nul 2>&1
if not exist "%HID%\DRIVER\Setup.exe" (
  echo   %BAD%Could not unpack it.%X%
  goto back
)
start "" "%HID%\DRIVER\Setup.exe"
echo(
echo   %W%In the hidusbf window:%X%
echo   %G%  1. Click Install Service.%X%
echo   %G%  2. Pick your mouse in the list and tick Filter On Device.%X%
echo   %G%  3. Choose the rate, for example 1000, and click Restart.%X%
echo   %G%  4. Unplug and plug in the mouse, then check it with Polling Rate - Test.%X%
echo(
echo   %Y%If the mouse stops working:%X% %G%plug in another mouse, open this panel again and%X%
echo   %G%choose Polling Rate - Overclock - Undo it.%X%
echo(
echo   %G%Files are in %HID%%X%
goto back

:hid_check
set "hid_ok=0"
if not exist "%HID_ZIP%" exit /b 0
for /f "usebackq delims=" %%h in (`powershell -NoProfile -Command "(Get-FileHash -Algorithm SHA256 -LiteralPath $env:HID_ZIP).Hash"`) do if /i "%%h"=="%HID_SHA%" set "hid_ok=1"
exit /b 0

:hid_undo
cls
echo(
echo   %W%Undo hidusbf%X%
echo   %G%Removes the hidusbf filter from every mouse that has it, so the mouse runs at its%X%
echo   %G%normal rate again. Use a second mouse or the keyboard if yours stopped working.%X%
echo(
echo      %C%[1]%X% %W%Remove the filter now%X%
echo      %C%[2]%X% %W%Show the steps to do it by hand%X%
echo      %C%[B]%X% Back
echo(
set "p="
set /p "p=     Choose an option: "
if "%p%"=="1" goto hid_undo_auto
if "%p%"=="2" goto hid_undo_hand
goto main

:hid_undo_auto
echo(
set "DOYA_SELF=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:DOYA_SELF); $a=$t.LastIndexOf('<#DOYA_FIX#>'); $b=$t.LastIndexOf('<#DOYA_POLL_TEST#>'); iex $t.Substring($a, $b - $a)"
echo(
echo   %G%Now unplug the mouse or its USB receiver, wait 5 seconds and plug it back in.%X%
echo   %G%If it still does not work, restart the PC.%X%
goto back

:hid_undo_hand
cls
echo(
echo   %W%Undo hidusbf by hand%X%
echo(
echo   %G%  1. Open hidusbf Setup: Polling Rate - Overclock - Download and open.%X%
echo   %G%     It opens the copy you already have without downloading again.%X%
echo   %G%  2. Pick your mouse and untick Filter On Device, then click Restart.%X%
echo   %G%  3. To remove hidusbf completely, right-click Install Service and choose%X%
echo   %G%     UnInstall Service. Always untick the filter first.%X%
echo(
echo   %G%Still not working: Device Manager - Mice and other pointing devices - right-click%X%
echo   %G%the mouse - Uninstall device, then unplug it and plug it back in.%X%
goto back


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


rem ======================================================================
rem   Polling rate test window. This part is PowerShell, not batch: option [5] then [1]
rem   reads it from this file. The batch part above never reaches it.
rem ======================================================================
rem ======================================================================
rem   Undo hidusbf (PowerShell, used by Polling Rate - Overclock - Undo it).
rem   The batch part above never reaches it.
rem ======================================================================
<#DOYA_FIX#>
$found = @()
foreach ($root in 'HKLM:\SYSTEM\CurrentControlSet\Enum\USB', 'HKLM:\SYSTEM\CurrentControlSet\Enum\HID') {
  foreach ($key in (Get-ChildItem -LiteralPath $root -Recurse -ErrorAction SilentlyContinue)) {
    foreach ($name in 'UpperFilters', 'LowerFilters') {
      $val = (Get-ItemProperty -LiteralPath $key.PSPath -Name $name -ErrorAction SilentlyContinue).$name
      if (-not $val) { continue }
      if (-not ($val | Where-Object { $_ -ieq 'hidusbf' })) { continue }
      $keep = @($val | Where-Object { $_ -ine 'hidusbf' })
      $id = $key.Name -replace '^HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Enum\\', ''
      try {
        if ($keep.Count -gt 0) { Set-ItemProperty -LiteralPath $key.PSPath -Name $name -Value ([string[]]$keep) -Type MultiString -ErrorAction Stop }
        else { Remove-ItemProperty -LiteralPath $key.PSPath -Name $name -ErrorAction Stop }
        $found += $id
        Write-Host "  Removed the filter from: $id" -ForegroundColor Green
      } catch {
        Write-Host "  Could not change: $id  -  use option 2 instead." -ForegroundColor Yellow
      }
    }
  }
}
if ($found.Count -eq 0) {
  Write-Host "  No device has the hidusbf filter on it." -ForegroundColor Yellow
  Write-Host "  If the mouse still does not work: Device Manager > Mice and other pointing devices"
  Write-Host "  (and Human Interface Devices) > right-click it > Uninstall device, then replug it."
} else {
  foreach ($id in ($found | Select-Object -Unique)) { pnputil /restart-device "$id" *> $null }
  Write-Host ""
  Write-Host "  Done. Removed the filter from $($found.Count) place(s)." -ForegroundColor Green
}

<#DOYA_POLL_TEST#>
$code = @'
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Runtime.InteropServices;
using System.Windows.Forms;

public class DoyaPollForm : Form
{
    [StructLayout(LayoutKind.Sequential)]
    struct RAWINPUTDEVICE { public ushort UsagePage; public ushort Usage; public uint Flags; public IntPtr Target; }

    [DllImport("user32.dll", SetLastError = true)]
    static extern bool RegisterRawInputDevices(RAWINPUTDEVICE[] devices, uint count, uint size);

    const int WM_INPUT = 0x00FF;
    const uint RIDEV_INPUTSINK = 0x00000100;

    long reports;
    readonly Stopwatch clock = Stopwatch.StartNew();
    readonly List<double> good = new List<double>();
    double best;
    readonly Label big = new Label(), sub = new Label(), help = new Label();
    readonly Timer timer = new Timer();

    public DoyaPollForm()
    {
        Text = "Doya Mouse Panel - Polling Rate Test";
        ClientSize = new Size(560, 300);
        BackColor = Color.FromArgb(12, 14, 18);
        ForeColor = Color.White;
        FormBorderStyle = FormBorderStyle.FixedSingle;
        MaximizeBox = false;
        StartPosition = FormStartPosition.CenterScreen;

        help.Text = "Move your mouse fast in big circles for a few seconds.";
        help.Font = new Font("Segoe UI", 11f);
        help.ForeColor = Color.FromArgb(150, 160, 175);
        help.TextAlign = ContentAlignment.MiddleCenter;
        help.SetBounds(0, 24, 560, 30);

        big.Text = "-";
        big.Font = new Font("Segoe UI", 44f, FontStyle.Bold);
        big.ForeColor = Color.FromArgb(0, 229, 255);
        big.TextAlign = ContentAlignment.MiddleCenter;
        big.SetBounds(0, 70, 560, 100);

        sub.Text = "Waiting for mouse movement";
        sub.Font = new Font("Segoe UI", 12f);
        sub.ForeColor = Color.FromArgb(220, 226, 234);
        sub.TextAlign = ContentAlignment.MiddleCenter;
        sub.SetBounds(0, 180, 560, 90);

        Controls.Add(help); Controls.Add(big); Controls.Add(sub);
        timer.Interval = 500;
        timer.Tick += OnTick;
        timer.Start();
    }

    protected override void OnHandleCreated(EventArgs e)
    {
        base.OnHandleCreated(e);
        RAWINPUTDEVICE[] mouse = new RAWINPUTDEVICE[1];
        mouse[0].UsagePage = 0x01;            // generic desktop
        mouse[0].Usage = 0x02;                // mouse
        mouse[0].Flags = RIDEV_INPUTSINK;     // keep counting when the pointer is over another window
        mouse[0].Target = Handle;
        RegisterRawInputDevices(mouse, 1, (uint)Marshal.SizeOf(typeof(RAWINPUTDEVICE)));
    }

    protected override void WndProc(ref Message m)
    {
        if (m.Msg == WM_INPUT) reports++;     // one message for each report the mouse sends
        base.WndProc(ref m);
    }

    static int Nearest(double hz)
    {
        int[] steps = { 125, 250, 500, 1000, 2000, 4000, 8000 };
        int pick = steps[0];
        foreach (int s in steps) if (Math.Abs(s - hz) < Math.Abs(pick - hz)) pick = s;
        return pick;
    }

    void OnTick(object sender, EventArgs e)
    {
        double seconds = clock.Elapsed.TotalSeconds;
        clock.Restart();
        long n = reports;
        reports = 0;
        double hz = n / seconds;
        if (hz < 60)
        {
            big.Text = good.Count > 0 ? Math.Round(best) + " Hz" : "-";
            if (good.Count == 0) sub.Text = "Waiting for mouse movement";
            return;
        }
        good.Add(hz);
        if (good.Count > 20) good.RemoveAt(0);
        if (hz > best) best = hz;
        big.Text = Math.Round(hz) + " Hz";
        sub.Text = "Highest: " + Math.Round(best) + " Hz\nYour mouse is running at about " + Nearest(best) + " Hz";
        if (Nearest(best) > 2000) sub.Text += "\n(this test can read rates above 2000 Hz a little low)";
    }
}
'@
Add-Type -TypeDefinition $code -ReferencedAssemblies System.Windows.Forms, System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()
[System.Windows.Forms.Application]::Run((New-Object DoyaPollForm))
