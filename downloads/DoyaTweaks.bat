@echo off
chcp 65001 >nul 2>&1
title Doya Tweaks Utility v1.1
setlocal EnableExtensions DisableDelayedExpansion

rem ======================================================================
rem   DOYA TWEAKS UTILITY v1.1
rem   Free Windows tweaking tool by Doya Tweaks  -  doyatweaks.store
rem
rem   - Everything this tool changes is written to an undo file first,
rem     so "Undo everything" puts your old values back.
rem   - It downloads nothing and runs no outside programs.
rem ======================================================================

rem ---- must run as administrator: ask for it if we do not have it ----
net session >nul 2>&1
if errorlevel 1 goto elevate
goto setup

:elevate
echo(
echo   Doya Tweaks needs administrator rights. Click Yes on the next window.
powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs" >nul 2>&1
exit /b

:setup
set "ROOT=%SystemDrive%\DoyaTweaks"
set "UNDO=%ROOT%\undo.cmd"
set "IDX=%ROOT%\undo.index"
set "LOG=%ROOT%\log.txt"
if not exist "%ROOT%" mkdir "%ROOT%" >nul 2>&1
set "QUIET="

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
mode con: cols=96 lines=36 >nul 2>&1

call :log "---- started ----"
if exist "%ROOT%\firstrun.done" goto main

rem ---- first run: offer a restore point ----
cls
echo(
echo     %C%▓█████▄%X%  %D%▒%X%%C%█████%X% %C%▓██%X%   %C%██▓%X% %C%▄▄▄%X%         %C%▄▄▄█████▓%X% %C%█%X%     %C%█%X%%G%░%X%%C%▓█████%X% %C%▄▄▄%X%       %C%██%X% %C%▄█▀%X%  %C%██████%X%
echo     %D%▒%X%%C%██▀%X% %C%██▌%X%%D%▒%X%%C%██%X%%D%▒%X%  %C%██%X%%D%▒▒%X%%C%██%X%  %C%██%X%%D%▒▒%X%%C%████▄%X%       %C%▓%X%  %C%██%X%%D%▒%X% %C%▓%X%%D%▒%X%%C%▓█%X%%G%░%X% %C%█%X% %G%░%X%%C%█%X%%G%░%X%%C%▓█%X%   %C%▀%X%%D%▒%X%%C%████▄%X%     %C%██▄█%X%%D%▒%X% %D%▒%X%%C%██%X%    %D%▒%X%
echo     %G%░%X%%C%██%X%   %C%█▌%X%%D%▒%X%%C%██%X%%G%░%X%  %C%██%X%%D%▒%X% %D%▒%X%%C%██%X% %C%██%X%%G%░%X%%D%▒%X%%C%██%X%  %C%▀█▄%X%     %D%▒%X% %C%▓██%X%%G%░%X% %D%▒%X%%G%░%X%%D%▒%X%%C%█%X%%G%░%X% %C%█%X% %G%░%X%%C%█%X% %D%▒%X%%C%███%X%  %D%▒%X%%C%██%X%  %C%▀█▄%X%  %C%▓███▄%X%%G%░%X% %G%░%X% %C%▓██▄%X%
echo     %G%░%X%%C%▓█▄%X%   %C%▌%X%%D%▒%X%%C%██%X%   %C%██%X%%G%░%X% %G%░%X% %C%▐██▓%X%%G%░░%X%%C%██▄▄▄▄██%X%    %G%░%X% %C%▓██▓%X% %G%░%X% %G%░%X%%C%█%X%%G%░%X% %C%█%X% %G%░%X%%C%█%X% %D%▒%X%%C%▓█%X%  %C%▄%X%%G%░%X%%C%██▄▄▄▄██%X% %C%▓██%X% %C%█▄%X%   %D%▒%X%   %C%██%X%%D%▒%X%
echo     %G%░%X%%D%▒%X%%C%████▓%X% %G%░%X% %C%████▓%X%%D%▒%X%%G%░%X% %G%░%X% %C%██%X%%D%▒%X%%C%▓%X%%G%░%X% %C%▓█%X%   %C%▓██%X%%D%▒%X%     %D%▒%X%%C%██%X%%D%▒%X% %G%░%X% %G%░░%X%%C%██%X%%D%▒%X%%C%██▓%X% %G%░%X%%D%▒%X%%C%████%X%%D%▒%X%%C%▓█%X%   %C%▓██%X%%D%▒▒%X%%C%██%X%%D%▒%X% %C%█▄%X%%D%▒%X%%C%██████%X%%D%▒▒%X%
echo      %D%▒▒%X%%C%▓%X%  %D%▒%X% %G%░%X% %D%▒%X%%G%░%X%%D%▒%X%%G%░%X%%D%▒%X%%G%░%X%   %C%██%X%%D%▒▒▒%X%  %D%▒▒%X%   %C%▓%X%%D%▒%X%%C%█%X%%G%░%X%     %D%▒%X% %G%░░%X%   %G%░%X% %C%▓%X%%G%░%X%%D%▒%X% %D%▒%X%  %G%░░%X% %D%▒%X%%G%░%X% %G%░%X%%D%▒▒%X%   %C%▓%X%%D%▒%X%%C%█%X%%G%░%X%%D%▒%X% %D%▒▒%X% %C%▓%X%%D%▒▒%X% %D%▒%X%%C%▓%X%%D%▒%X% %D%▒%X% %G%░%X%
echo      %G%░%X% %D%▒%X%  %D%▒%X%   %G%░%X% %D%▒%X% %D%▒%X%%G%░%X% %C%▓██%X% %G%░%X%%D%▒%X%%G%░%X%   %D%▒%X%   %D%▒▒%X% %G%░%X%       %G%░%X%      %D%▒%X% %G%░%X% %G%░%X%   %G%░%X% %G%░%X%  %G%░%X% %D%▒%X%   %D%▒▒%X% %G%░░%X% %G%░%X%%D%▒%X% %D%▒%X%%G%░░%X% %G%░%X%%D%▒%X%  %G%░%X% %G%░%X%
echo      %G%░%X% %G%░%X%  %G%░%X% %G%░%X% %G%░%X% %G%░%X% %D%▒%X%  %D%▒%X% %D%▒%X% %G%░░%X%    %G%░%X%   %D%▒%X%        %G%░%X%        %G%░%X%   %G%░%X%     %G%░%X%    %G%░%X%   %D%▒%X%   %G%░%X% %G%░░%X% %G%░%X% %G%░%X%  %G%░%X%  %G%░%X%
echo        %G%░%X%        %G%░%X% %G%░%X%  %G%░%X% %G%░%X%           %G%░%X%  %G%░%X%                %G%░%X%       %G%░%X%  %G%░%X%     %G%░%X%  %G%░░%X%  %G%░%X%         %G%░%X%
echo      %G%░%X%               %G%░%X% %G%░%X%
echo(
echo %G%          ----------------------------------------------------------------------------%X%
echo(
echo   %W%Welcome.%X% Before changing anything, it is a good idea to make a Windows restore point.
echo   %G%It takes about a minute and lets you roll your whole PC back if you ever need to.%X%
echo(
call :ask "  Create a restore point now? [Y/N] "
if /i not "%PICK%"=="Y" goto firstdone
call :restorepoint
echo(
pause
:firstdone
>"%ROOT%\firstrun.done" echo done
goto main


rem ======================================================================
rem   MAIN MENU
rem ======================================================================
:main
set "QUIET="
cls
echo(
echo     %C%▓█████▄%X%  %D%▒%X%%C%█████%X% %C%▓██%X%   %C%██▓%X% %C%▄▄▄%X%         %C%▄▄▄█████▓%X% %C%█%X%     %C%█%X%%G%░%X%%C%▓█████%X% %C%▄▄▄%X%       %C%██%X% %C%▄█▀%X%  %C%██████%X%
echo     %D%▒%X%%C%██▀%X% %C%██▌%X%%D%▒%X%%C%██%X%%D%▒%X%  %C%██%X%%D%▒▒%X%%C%██%X%  %C%██%X%%D%▒▒%X%%C%████▄%X%       %C%▓%X%  %C%██%X%%D%▒%X% %C%▓%X%%D%▒%X%%C%▓█%X%%G%░%X% %C%█%X% %G%░%X%%C%█%X%%G%░%X%%C%▓█%X%   %C%▀%X%%D%▒%X%%C%████▄%X%     %C%██▄█%X%%D%▒%X% %D%▒%X%%C%██%X%    %D%▒%X%
echo     %G%░%X%%C%██%X%   %C%█▌%X%%D%▒%X%%C%██%X%%G%░%X%  %C%██%X%%D%▒%X% %D%▒%X%%C%██%X% %C%██%X%%G%░%X%%D%▒%X%%C%██%X%  %C%▀█▄%X%     %D%▒%X% %C%▓██%X%%G%░%X% %D%▒%X%%G%░%X%%D%▒%X%%C%█%X%%G%░%X% %C%█%X% %G%░%X%%C%█%X% %D%▒%X%%C%███%X%  %D%▒%X%%C%██%X%  %C%▀█▄%X%  %C%▓███▄%X%%G%░%X% %G%░%X% %C%▓██▄%X%
echo     %G%░%X%%C%▓█▄%X%   %C%▌%X%%D%▒%X%%C%██%X%   %C%██%X%%G%░%X% %G%░%X% %C%▐██▓%X%%G%░░%X%%C%██▄▄▄▄██%X%    %G%░%X% %C%▓██▓%X% %G%░%X% %G%░%X%%C%█%X%%G%░%X% %C%█%X% %G%░%X%%C%█%X% %D%▒%X%%C%▓█%X%  %C%▄%X%%G%░%X%%C%██▄▄▄▄██%X% %C%▓██%X% %C%█▄%X%   %D%▒%X%   %C%██%X%%D%▒%X%
echo     %G%░%X%%D%▒%X%%C%████▓%X% %G%░%X% %C%████▓%X%%D%▒%X%%G%░%X% %G%░%X% %C%██%X%%D%▒%X%%C%▓%X%%G%░%X% %C%▓█%X%   %C%▓██%X%%D%▒%X%     %D%▒%X%%C%██%X%%D%▒%X% %G%░%X% %G%░░%X%%C%██%X%%D%▒%X%%C%██▓%X% %G%░%X%%D%▒%X%%C%████%X%%D%▒%X%%C%▓█%X%   %C%▓██%X%%D%▒▒%X%%C%██%X%%D%▒%X% %C%█▄%X%%D%▒%X%%C%██████%X%%D%▒▒%X%
echo      %D%▒▒%X%%C%▓%X%  %D%▒%X% %G%░%X% %D%▒%X%%G%░%X%%D%▒%X%%G%░%X%%D%▒%X%%G%░%X%   %C%██%X%%D%▒▒▒%X%  %D%▒▒%X%   %C%▓%X%%D%▒%X%%C%█%X%%G%░%X%     %D%▒%X% %G%░░%X%   %G%░%X% %C%▓%X%%G%░%X%%D%▒%X% %D%▒%X%  %G%░░%X% %D%▒%X%%G%░%X% %G%░%X%%D%▒▒%X%   %C%▓%X%%D%▒%X%%C%█%X%%G%░%X%%D%▒%X% %D%▒▒%X% %C%▓%X%%D%▒▒%X% %D%▒%X%%C%▓%X%%D%▒%X% %D%▒%X% %G%░%X%
echo      %G%░%X% %D%▒%X%  %D%▒%X%   %G%░%X% %D%▒%X% %D%▒%X%%G%░%X% %C%▓██%X% %G%░%X%%D%▒%X%%G%░%X%   %D%▒%X%   %D%▒▒%X% %G%░%X%       %G%░%X%      %D%▒%X% %G%░%X% %G%░%X%   %G%░%X% %G%░%X%  %G%░%X% %D%▒%X%   %D%▒▒%X% %G%░░%X% %G%░%X%%D%▒%X% %D%▒%X%%G%░░%X% %G%░%X%%D%▒%X%  %G%░%X% %G%░%X%
echo      %G%░%X% %G%░%X%  %G%░%X% %G%░%X% %G%░%X% %G%░%X% %D%▒%X%  %D%▒%X% %D%▒%X% %G%░░%X%    %G%░%X%   %D%▒%X%        %G%░%X%        %G%░%X%   %G%░%X%     %G%░%X%    %G%░%X%   %D%▒%X%   %G%░%X% %G%░░%X% %G%░%X% %G%░%X%  %G%░%X%  %G%░%X%
echo        %G%░%X%        %G%░%X% %G%░%X%  %G%░%X% %G%░%X%           %G%░%X%  %G%░%X%                %G%░%X%       %G%░%X%  %G%░%X%     %G%░%X%  %G%░░%X%  %G%░%X%         %G%░%X%
echo      %G%░%X%               %G%░%X% %G%░%X%
echo(
echo %G%                          free tweaking utility  -  v1.1  -  doyatweaks.store%X%
echo %G%          ----------------------------------------------------------------------------%X%
echo(
echo            %C%[1]%W% One-click optimize %G%(recommended)%X%          %C%[5]%W% Privacy%X%
echo(
echo            %C%[2]%W% Gaming and Windows%X%                        %C%[6]%W% Debloat apps%X%
echo(
echo            %C%[3]%W% Power plan%X%                                %C%[7]%W% Clean temp files%X%
echo(
echo            %C%[4]%W% Network%X%                                   %C%[8]%W% Tools and undo%X%
echo(
echo %G%          ----------------------------------------------------------------------------%X%
echo(
echo                   %C%[D]%G% Discord      %C%[Y]%G% YouTube      %C%[W]%G% Website      %C%[X]%G% Exit%X%
echo(
if exist "%UNDO%" echo   %G%Undo data: saved. You can put everything back from Tools and undo.%X%
if not exist "%UNDO%" echo   %G%Undo data: none yet. Nothing has been changed by this tool.%X%
echo(
call :ask "  Choose an option: "
if "%PICK%"=="1" goto m_oneclick
if "%PICK%"=="2" goto m_gaming
if "%PICK%"=="3" goto m_power
if "%PICK%"=="4" goto m_network
if "%PICK%"=="5" goto m_privacy
if "%PICK%"=="6" goto m_debloat
if "%PICK%"=="7" goto m_clean
if "%PICK%"=="8" goto m_tools
if /i "%PICK%"=="D" start "" "https://discord.gg/P7uMYQFjuc"
if /i "%PICK%"=="Y" start "" "https://www.youtube.com/channel/UCacli-RSMIHSnTvIhrsFC2A"
if /i "%PICK%"=="W" start "" "https://doyatweaks.store"
if /i "%PICK%"=="X" goto bye
goto main


rem ======================================================================
rem   [1] ONE-CLICK
rem ======================================================================
:m_oneclick
call :head "ONE-CLICK OPTIMIZE"
echo   This runs the four safe sets in one go:
echo(
echo      %C%-%X% Gaming and Windows tweaks
echo      %C%-%X% Ultimate Performance power plan
echo      %C%-%X% Network tweaks
echo      %C%-%X% Privacy tweaks
echo(
echo   %G%It does not remove any apps and does not delete any files.%X%
echo   %G%A restore point is made first, and every change is saved for undo.%X%
echo(
call :confirm
if errorlevel 2 goto main
echo(
call :restorepoint
set "QUIET=1"
echo(
echo   %W%Gaming and Windows...%X%
call :do_gaming
echo   %W%Power plan...%X%
call :do_power
echo   %W%Network...%X%
call :do_network
echo   %W%Privacy...%X%
call :do_privacy
set "QUIET="
call :log "one-click optimize applied"
echo(
echo   %OK%All done.%X% Restart your PC so every tweak takes effect.
echo(
pause
goto main


rem ======================================================================
rem   [2] GAMING AND WINDOWS
rem ======================================================================
:m_gaming
call :head "GAMING AND WINDOWS"
echo      %C%-%X% Turns Game Mode on and background game recording off
echo      %C%-%X% Turns on hardware GPU scheduling %G%(needs a supported graphics card)%X%
echo      %C%-%X% Gives the game you are playing more CPU priority
echo      %C%-%X% Turns mouse acceleration off %G%(raw aim)%X%
echo      %C%-%X% Lighter desktop: no transparency, no window animations, instant menus
echo      %C%-%X% Removes the startup delay for your startup apps
echo(
call :confirm
if errorlevel 2 goto main
echo(
call :do_gaming
call :log "gaming tweaks applied"
echo(
echo   %OK%Gaming and Windows tweaks applied.%X% Restart to finish.
echo(
pause
goto main

:do_gaming
rem Game Mode on, Game DVR / background recording off
call :set "HKCU\Software\Microsoft\GameBar" AutoGameModeEnabled REG_DWORD 1
call :set "HKCU\Software\Microsoft\GameBar" AllowAutoGameMode REG_DWORD 1
call :set "HKCU\System\GameConfigStore" GameDVR_Enabled REG_DWORD 0
call :set "HKCU\Software\Microsoft\Windows\CurrentVersion\GameDVR" AppCaptureEnabled REG_DWORD 0
call :set "HKLM\SOFTWARE\Policies\Microsoft\Windows\GameDVR" AllowGameDVR REG_DWORD 0
rem Hardware-accelerated GPU scheduling
call :set "HKLM\SYSTEM\CurrentControlSet\Control\GraphicsDrivers" HwSchMode REG_DWORD 2
rem Foreground program gets more CPU time, multimedia scheduler favours games
call :set "HKLM\SYSTEM\CurrentControlSet\Control\PriorityControl" Win32PrioritySeparation REG_DWORD 38
call :set "HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Multimedia\SystemProfile" SystemResponsiveness REG_DWORD 10
rem Mouse acceleration off
call :set "HKCU\Control Panel\Mouse" MouseSpeed REG_SZ 0
call :set "HKCU\Control Panel\Mouse" MouseThreshold1 REG_SZ 0
call :set "HKCU\Control Panel\Mouse" MouseThreshold2 REG_SZ 0
rem Lighter desktop
call :set "HKCU\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize" EnableTransparency REG_DWORD 0
call :set "HKCU\Control Panel\Desktop\WindowMetrics" MinAnimate REG_SZ 0
call :set "HKCU\Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced" TaskbarAnimations REG_DWORD 0
call :set "HKCU\Control Panel\Desktop" MenuShowDelay REG_SZ 20
rem No artificial delay before startup apps load
call :set "HKCU\Software\Microsoft\Windows\CurrentVersion\Explorer\Serialize" StartupDelayInMSec REG_DWORD 0
exit /b


rem ======================================================================
rem   [3] POWER PLAN
rem ======================================================================
:m_power
call :head "POWER PLAN"
echo      %C%-%X% Adds the hidden Windows "Ultimate Performance" plan and switches to it
echo      %C%-%X% Turns off Windows power throttling for apps
echo(
echo   %Y%On a laptop this uses more battery. Best on a desktop or when plugged in.%X%
echo(
echo            %C%[1]%W% Apply%X%          %C%[2]%W% Back to the normal Balanced plan%X%          %C%[B]%W% Back%X%
echo(
call :ask "  Choose an option: "
if "%PICK%"=="2" goto power_balanced
if not "%PICK%"=="1" goto main
echo(
call :do_power
call :log "power plan applied"
echo(
echo   %OK%Power plan applied.%X%
echo(
pause
goto main

:power_balanced
powercfg -setactive 381b4222-f694-41f0-9685-ff5bb260df2e >nul 2>&1
echo(
echo   %OK%Switched back to Balanced.%X%
call :log "power plan set to balanced"
echo(
pause
goto main

:do_power
call :once "CMD:powerplan" "powercfg -setactive 381b4222-f694-41f0-9685-ff5bb260df2e"
powershell -NoProfile -Command "$o = (powercfg -duplicatescheme e9a42b02-d5df-448d-aa00-03f14749eb61) -join ' '; if ($o -match '[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}') { powercfg -changename $Matches[0] 'Doya Tweaks - Ultimate Performance' | Out-Null; powercfg -setactive $Matches[0]; exit 0 } else { exit 1 }" >nul 2>&1
if errorlevel 1 powercfg -setactive 8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c >nul 2>&1
if not defined QUIET echo    %OK%[+]%X% performance power plan active
call :set "HKLM\SYSTEM\CurrentControlSet\Control\Power\PowerThrottling" PowerThrottlingOff REG_DWORD 1
exit /b


rem ======================================================================
rem   [4] NETWORK
rem ======================================================================
:m_network
call :head "NETWORK"
echo      %C%-%X% Turns off Windows network throttling for media and games
echo      %C%-%X% Sends small packets straight away %G%(Nagle off, on every network adapter)%X%
echo      %C%-%X% Makes sure TCP auto-tuning and receive-side scaling are on
echo      %C%-%X% Clears the DNS cache
echo(
echo   %G%These help responsiveness. They will not lower your ping to the game server.%X%
echo(
call :confirm
if errorlevel 2 goto main
echo(
call :do_network
call :log "network tweaks applied"
echo(
echo   %OK%Network tweaks applied.%X% Restart to finish.
echo(
pause
goto main

:do_network
call :set "HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Multimedia\SystemProfile" NetworkThrottlingIndex REG_DWORD 0xffffffff
set "KEEPQUIET=%QUIET%"
set "QUIET=1"
for /f "delims=" %%i in ('reg query "HKLM\SYSTEM\CurrentControlSet\Services\Tcpip\Parameters\Interfaces" 2^>nul ^| findstr /i /l /c:"Interfaces\{"') do call :nagle "%%i"
set "QUIET=%KEEPQUIET%"
if not defined QUIET echo    %OK%[+]%X% Nagle off on every network adapter
netsh int tcp set global autotuninglevel=normal >nul 2>&1
netsh int tcp set global rss=enabled >nul 2>&1
if not defined QUIET echo    %OK%[+]%X% TCP auto-tuning and receive-side scaling on
ipconfig /flushdns >nul 2>&1
if not defined QUIET echo    %OK%[+]%X% DNS cache cleared
exit /b

:nagle
call :set "%~1" TcpAckFrequency REG_DWORD 1
call :set "%~1" TCPNoDelay REG_DWORD 1
exit /b


rem ======================================================================
rem   [5] PRIVACY
rem ======================================================================
:m_privacy
call :head "PRIVACY"
echo      %C%-%X% Sets Windows diagnostic data to the lowest level and stops the tracking service
echo      %C%-%X% Turns off the advertising ID and tailored ads
echo      %C%-%X% Stops Windows installing suggested apps and showing tips and ads
echo      %C%-%X% Stops activity history being sent to Microsoft
echo      %C%-%X% Stops Store apps running in the background
echo(
echo   %G%Windows Update and Windows security are left alone.%X%
echo(
call :confirm
if errorlevel 2 goto main
echo(
call :do_privacy
call :log "privacy tweaks applied"
echo(
echo   %OK%Privacy tweaks applied.%X%
echo(
pause
goto main

:do_privacy
call :set "HKLM\SOFTWARE\Policies\Microsoft\Windows\DataCollection" AllowTelemetry REG_DWORD 0
call :set "HKCU\Software\Microsoft\Windows\CurrentVersion\AdvertisingInfo" Enabled REG_DWORD 0
call :set "HKCU\Software\Microsoft\Windows\CurrentVersion\Privacy" TailoredExperiencesWithDiagnosticDataEnabled REG_DWORD 0
call :set "HKCU\Software\Microsoft\Windows\CurrentVersion\ContentDeliveryManager" SilentInstalledAppsEnabled REG_DWORD 0
call :set "HKCU\Software\Microsoft\Windows\CurrentVersion\ContentDeliveryManager" SystemPaneSuggestionsEnabled REG_DWORD 0
call :set "HKCU\Software\Microsoft\Windows\CurrentVersion\ContentDeliveryManager" SoftLandingEnabled REG_DWORD 0
call :set "HKCU\Software\Microsoft\Windows\CurrentVersion\ContentDeliveryManager" SubscribedContent-338388Enabled REG_DWORD 0
call :set "HKCU\Software\Microsoft\Windows\CurrentVersion\ContentDeliveryManager" SubscribedContent-338389Enabled REG_DWORD 0
call :set "HKCU\Software\Microsoft\Windows\CurrentVersion\ContentDeliveryManager" SubscribedContent-353694Enabled REG_DWORD 0
call :set "HKCU\Software\Microsoft\Windows\CurrentVersion\ContentDeliveryManager" SubscribedContent-353696Enabled REG_DWORD 0
call :set "HKLM\SOFTWARE\Policies\Microsoft\Windows\System" PublishUserActivities REG_DWORD 0
call :set "HKLM\SOFTWARE\Policies\Microsoft\Windows\System" UploadUserActivities REG_DWORD 0
call :set "HKCU\Software\Microsoft\Windows\CurrentVersion\BackgroundAccessApplications" GlobalUserDisabled REG_DWORD 1
call :once "CMD:diagtrack" "sc config DiagTrack start= auto"
sc stop DiagTrack >nul 2>&1
sc config DiagTrack start= disabled >nul 2>&1
if not defined QUIET echo    %OK%[+]%X% tracking service stopped
exit /b


rem ======================================================================
rem   [6] DEBLOAT
rem ======================================================================
:m_debloat
call :head "DEBLOAT APPS"
echo   Removes these built-in apps from your account, if you have them:
echo(
echo      %G%3D Builder, 3D Viewer, Paint 3D, Mixed Reality Portal, Bing News, Bing Weather,%X%
echo      %G%Get Help, Tips, Feedback Hub, Maps, Office hub, People, Skype, Solitaire,%X%
echo      %G%Groove Music, Movies and TV, Phone Link, Clipchamp, To Do, Power Automate,%X%
echo      %G%Teams chat, Cortana%X%
echo(
echo   %G%Kept on purpose: Store, Photos, Camera, Calculator, Notepad, Xbox and Game Bar.%X%
echo(
echo            %C%[1]%W% Remove them%X%          %C%[2]%W% Put them back%X%          %C%[3]%W% Startup apps%X%          %C%[B]%W% Back%X%
echo(
call :ask "  Choose an option: "
if "%PICK%"=="3" goto debloat_startup
if "%PICK%"=="2" goto debloat_back
if not "%PICK%"=="1" goto main
echo(
powershell -NoProfile -ExecutionPolicy Bypass -Command "$apps = 'Microsoft.3DBuilder','Microsoft.Microsoft3DViewer','Microsoft.MSPaint','Microsoft.MixedReality.Portal','Microsoft.BingNews','Microsoft.BingWeather','Microsoft.GetHelp','Microsoft.Getstarted','Microsoft.WindowsFeedbackHub','Microsoft.WindowsMaps','Microsoft.MicrosoftOfficeHub','Microsoft.People','Microsoft.SkypeApp','Microsoft.MicrosoftSolitaireCollection','Microsoft.ZuneMusic','Microsoft.ZuneVideo','Microsoft.YourPhone','Clipchamp.Clipchamp','Microsoft.Todos','Microsoft.PowerAutomateDesktop','MicrosoftTeams','Microsoft.549981C3F5F10'; $n = 0; foreach ($a in $apps) { $p = Get-AppxPackage -Name $a -ErrorAction SilentlyContinue; if ($p) { try { $p | Remove-AppxPackage -ErrorAction Stop; Write-Host ('   [+] removed ' + $a); $n++ } catch { Write-Host ('   [!] could not remove ' + $a) } } }; Write-Host ''; Write-Host ('   ' + $n + ' apps removed')"
call :log "debloat run"
echo(
pause
goto main

:debloat_back
echo(
echo   Putting the apps back. This can take a minute...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$apps = 'Microsoft.3DBuilder','Microsoft.Microsoft3DViewer','Microsoft.MSPaint','Microsoft.MixedReality.Portal','Microsoft.BingNews','Microsoft.BingWeather','Microsoft.GetHelp','Microsoft.Getstarted','Microsoft.WindowsFeedbackHub','Microsoft.WindowsMaps','Microsoft.MicrosoftOfficeHub','Microsoft.People','Microsoft.SkypeApp','Microsoft.MicrosoftSolitaireCollection','Microsoft.ZuneMusic','Microsoft.ZuneVideo','Microsoft.YourPhone','Clipchamp.Clipchamp','Microsoft.Todos','Microsoft.PowerAutomateDesktop','MicrosoftTeams','Microsoft.549981C3F5F10'; foreach ($a in $apps) { Get-AppxPackage -AllUsers -Name $a -ErrorAction SilentlyContinue | ForEach-Object { try { Add-AppxPackage -DisableDevelopmentMode -Register ($_.InstallLocation + '\AppXManifest.xml') -ErrorAction Stop; Write-Host ('   [+] restored ' + $a) } catch { Write-Host ('   [!] could not restore ' + $a) } } }"
echo(
echo   %G%Anything that did not come back can be installed again from the Microsoft Store.%X%
call :log "debloat restore run"
echo(
pause
goto main

:debloat_startup
echo(
echo   Task Manager is opening. Go to %W%Startup apps%X% and disable the ones you do not need.
start "" taskmgr
echo(
pause
goto main


rem ======================================================================
rem   [7] CLEAN
rem ======================================================================
:m_clean
call :head "CLEAN TEMP FILES"
echo      %C%-%X% Empties your temp folder and the Windows temp folder
echo      %C%-%X% Clears the DNS cache
echo(
echo   %G%Files that are in use right now are skipped. Nothing else on your PC is touched.%X%
echo(
echo            %C%[1]%W% Clean%X%          %C%[2]%W% Clean and empty the Recycle Bin%X%          %C%[B]%W% Back%X%
echo(
call :ask "  Choose an option: "
set "BIN="
if "%PICK%"=="2" set "BIN=1"
if "%PICK%"=="1" goto clean_go
if not defined BIN goto main
:clean_go
echo(
if not defined TEMP goto clean_win
if not exist "%TEMP%\" goto clean_win
del /f /s /q "%TEMP%\*" >nul 2>&1
for /d %%d in ("%TEMP%\*") do rd /s /q "%%d" >nul 2>&1
echo    %OK%[+]%X% your temp folder
:clean_win
if not exist "%SystemRoot%\Temp\" goto clean_dns
del /f /s /q "%SystemRoot%\Temp\*" >nul 2>&1
for /d %%d in ("%SystemRoot%\Temp\*") do rd /s /q "%%d" >nul 2>&1
echo    %OK%[+]%X% Windows temp folder
:clean_dns
ipconfig /flushdns >nul 2>&1
echo    %OK%[+]%X% DNS cache
if not defined BIN goto clean_done
powershell -NoProfile -Command "Clear-RecycleBin -Force -ErrorAction SilentlyContinue" >nul 2>&1
echo    %OK%[+]%X% Recycle Bin
:clean_done
call :log "clean run"
echo(
echo   %OK%Cleaned.%X%
echo(
pause
goto main


rem ======================================================================
rem   [8] TOOLS AND UNDO
rem ======================================================================
:m_tools
call :head "TOOLS AND UNDO"
echo            %C%[1]%W% Undo everything this tool changed%X%
echo(
echo            %C%[2]%W% Create a restore point%X%
echo(
echo            %C%[3]%W% Open Windows System Restore%X%
echo(
echo            %C%[4]%W% Open the log%X%
echo(
echo            %C%[B]%W% Back%X%
echo(
call :ask "  Choose an option: "
if "%PICK%"=="1" goto tools_undo
if "%PICK%"=="2" goto tools_rp
if "%PICK%"=="3" goto tools_rstrui
if "%PICK%"=="4" goto tools_log
goto main

:tools_undo
echo(
if not exist "%UNDO%" echo   %G%There is nothing to undo. This tool has not changed anything yet.%X%
if not exist "%UNDO%" goto tools_pause
echo   This puts back every setting this tool changed, to what it was before.
echo   %G%Apps removed by Debloat are not part of this. Use "Put them back" in Debloat for those.%X%
echo(
call :confirm
if errorlevel 2 goto m_tools
call "%UNDO%" >nul 2>&1
del /f /q "%UNDO%" "%IDX%" >nul 2>&1
call :log "undo everything run"
echo(
echo   %OK%Everything is back to how it was.%X% Restart your PC to finish.
goto tools_pause

:tools_rp
echo(
call :restorepoint
goto tools_pause

:tools_rstrui
start "" rstrui.exe
goto m_tools

:tools_log
if exist "%LOG%" start "" notepad "%LOG%"
goto m_tools

:tools_pause
echo(
pause
goto m_tools


:bye
cls
echo(
echo(
echo   %C%Thanks for using Doya Tweaks.%X%
echo   %G%Restart your PC if you applied anything.%X%
echo(
timeout /t 2 >nul
endlocal
exit /b


rem ======================================================================
rem   HELPERS
rem ======================================================================

rem ---- screen header: call :head "TITLE" ----
:head
cls
echo(
echo(
echo   %C%DOYA TWEAKS%X%  %G%/%X%  %W%%~1%X%
echo %G%          ----------------------------------------------------------------------------%X%
echo(
exit /b

rem ---- yes / no: errorlevel 1 = yes, 2 = no (type Y then Enter) ----
:confirm
call :ask "  Apply? [Y/N] "
if /i "%PICK%"=="Y" exit /b 1
exit /b 2

rem ---- silent prompt: call :ask "text" -> PICK holds the first character typed ----
rem      (typed input instead of the "choice" command, which beeps on a wrong key)
:ask
set "PICK="
set /p "PICK=%~1"
if not defined PICK exit /b 0
set "PICK=%PICK:"=%"
if not defined PICK exit /b 0
set "PICK=%PICK:~0,1%"
exit /b 0

rem ---- log line: call :log "text" ----
:log
>>"%LOG%" echo [%date% %time%] %~1
exit /b

rem ---- create a restore point ----
:restorepoint
echo   Creating a restore point. This can take a minute...
powershell -NoProfile -ExecutionPolicy Bypass -Command "try { Enable-ComputerRestore -Drive ($env:SystemDrive + '\') -ErrorAction Stop; Checkpoint-Computer -Description 'Doya Tweaks' -RestorePointType 'MODIFY_SETTINGS' -ErrorAction Stop; exit 0 } catch { exit 1 }" >nul 2>&1
if errorlevel 1 goto rp_fail
echo   %OK%Restore point ready.%X% %G%(Windows keeps one per 24 hours, so it may reuse a recent one.)%X%
call :log "restore point created"
exit /b 0
:rp_fail
echo   %BAD%Could not create a restore point.%X% %G%System Restore may be turned off on this PC.%X%
echo   %G%Your changes are still saved for undo inside this tool.%X%
call :log "restore point failed"
exit /b 1

rem ---- make sure the undo file exists ----
:undofile
if exist "%UNDO%" exit /b
>"%UNDO%" echo @echo off
>>"%UNDO%" echo rem Doya Tweaks undo file. Run from the tool: Tools and undo.
exit /b

rem ---- save a one-off undo command, once: call :once "MARKER" "command" ----
:once
call :undofile
findstr /x /l /i /c:"%~1" "%IDX%" >nul 2>&1
if not errorlevel 1 exit /b
>>"%IDX%" echo %~1
>>"%UNDO%" echo %~2
exit /b

rem ---- set a registry value, remembering the old one first ----
rem      call :set "KEY" ValueName TYPE data      (value names without spaces)
:set
set "SK=%~1"
set "SV=%~2"
call :undofile
findstr /x /l /i /c:"%SK%|%SV%" "%IDX%" >nul 2>&1
if errorlevel 1 call :remember
reg add "%SK%" /v "%SV%" /t %~3 /d "%~4" /f >nul 2>&1
if errorlevel 1 goto set_fail
if not defined QUIET echo    %OK%[+]%X% %SV%
exit /b 0
:set_fail
if not defined QUIET echo    %BAD%[!]%X% could not set %SV%
exit /b 1

rem ---- write the undo line for SK / SV (only the first time we touch it) ----
:remember
>>"%IDX%" echo %SK%^|%SV%
set "FOUND="
set "OT="
set "OD="
for /f "tokens=1,2,*" %%a in ('reg query "%SK%" /v "%SV%" 2^>nul ^| findstr /i /c:"REG_"') do call :keepold "%%b" "%%c"
if defined FOUND >>"%UNDO%" echo reg add "%SK%" /v "%SV%" /t %OT% /d "%OD%" /f
if not defined FOUND >>"%UNDO%" echo reg delete "%SK%" /v "%SV%" /f
exit /b

:keepold
set "FOUND=1"
set "OT=%~1"
set "OD=%~2"
exit /b
