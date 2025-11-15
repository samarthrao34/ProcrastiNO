# ProcrastiNO - Enhanced Version Setup Script

Write-Host "ProcrastiNO - Enhanced Version Setup" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Backup original files
Write-Host "Creating backups of original files..." -ForegroundColor Yellow

if (Test-Path "templates\index.html") {
    Copy-Item "templates\index.html" "templates\index-original.html" -Force
    Write-Host "Backed up index.html" -ForegroundColor Green
}

if (Test-Path "static\style.css") {
    Copy-Item "static\style.css" "static\style-original.css" -Force
    Write-Host "Backed up style.css" -ForegroundColor Green
}

if (Test-Path "static\script.js") {
    Copy-Item "static\script.js" "static\script-original.js" -Force
    Write-Host "Backed up script.js" -ForegroundColor Green
}

# Activate enhanced files
Write-Host "`nActivating enhanced version..." -ForegroundColor Yellow

if (Test-Path "templates\index-enhanced.html") {
    Copy-Item "templates\index-enhanced.html" "templates\index.html" -Force
    Write-Host "Activated enhanced HTML" -ForegroundColor Green
}

if (Test-Path "static\style-enhanced.css") {
    Copy-Item "static\style-enhanced.css" "static\style.css" -Force
    Write-Host "Activated enhanced CSS" -ForegroundColor Green
}

if (Test-Path "static\script-enhanced.js") {
    Copy-Item "static\script-enhanced.js" "static\script.js" -Force
    Write-Host "Activated enhanced JavaScript" -ForegroundColor Green
}

Write-Host "`nSetup Complete!" -ForegroundColor Cyan
Write-Host "`nNew Features Available:" -ForegroundColor White
Write-Host "  * Dark Mode Toggle" -ForegroundColor Gray
Write-Host "  * Task Priority and Difficulty Levels" -ForegroundColor Gray
Write-Host "  * Task Editing" -ForegroundColor Gray
Write-Host "  * Due Dates and Overdue Warnings" -ForegroundColor Gray
Write-Host "  * Tags and Search" -ForegroundColor Gray
Write-Host "  * Bulk Actions (Complete/Delete)" -ForegroundColor Gray
Write-Host "  * 11 Achievements System" -ForegroundColor Gray
Write-Host "  * Analytics Dashboard with Charts" -ForegroundColor Gray
Write-Host "  * Timer History and Auto-Break" -ForegroundColor Gray
Write-Host "  * Export Data Functionality" -ForegroundColor Gray
Write-Host "  * Browser Notifications" -ForegroundColor Gray

Write-Host "`nReady to Run!" -ForegroundColor Green
Write-Host "Start the app with: " -NoNewline -ForegroundColor White
Write-Host "python app.py" -ForegroundColor Yellow

Write-Host "`nTip: Read README-ENHANCED.md for detailed feature guide!" -ForegroundColor Cyan
Write-Host ""
