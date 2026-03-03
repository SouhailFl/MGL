@echo off
title MyGamingList — Open Firewall Port 3000
echo.
echo  Opening TCP port 3000 for ZeroTier access...
netsh advfirewall firewall add rule name="MyGamingList Next.js" dir=in action=allow protocol=TCP localport=3000
echo.
echo  Done! Port 3000 is now open.
echo  Your ZeroTier peer can reach you at YOUR_ZEROTIER_IP:3000
echo.
pause
