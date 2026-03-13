#!/usr/bin/env pwsh

Write-Host "=== COMPREHENSIVE AI COLLEGE SYSTEM TEST ===" -ForegroundColor Cyan
Write-Host "Testing Material Management and Notifications`n" -ForegroundColor Yellow

# Login
Write-Host "1. ADMIN LOGIN" -ForegroundColor Cyan
$loginResp = Invoke-WebRequest -Uri "http://localhost:5000/auth/login" `
  -Method Post -ContentType "application/json" `
  -Body '{"username":"admin","password":"admin123"}' `
  -UseBasicParsing
$token = ($loginResp.Content | ConvertFrom-Json).token
Write-Host "   Status: Connected" -ForegroundColor Green

# Add multiple materials
Write-Host "`n2. ADD STUDY MATERIALS" -ForegroundColor Cyan
$materials = @(
  'add material "Chapter 2: Variables" to CSE',
  'add material "Database Design" to IT',
  'add material "Calculus Basics" to CSE'
)
foreach ($cmd in $materials) {
  $resp = Invoke-WebRequest -Uri "http://localhost:5000/ai/chat" `
    -Method Post -ContentType "application/json" `
    -Headers @{ Authorization = "Bearer $token" } `
    -Body (@{ message = $cmd } | ConvertTo-Json) `
    -UseBasicParsing
  $data = $resp.Content | ConvertFrom-Json
  Write-Host "   + $($data.message)" -ForegroundColor Green
}

# Show all materials
Write-Host "`n3. LIST ALL MATERIALS" -ForegroundColor Cyan
$showResp = Invoke-WebRequest -Uri "http://localhost:5000/ai/chat" `
  -Method Post -ContentType "application/json" `
  -Headers @{ Authorization = "Bearer $token" } `
  -Body '{"message":"show materials"}' `
  -UseBasicParsing
$showData = $showResp.Content | ConvertFrom-Json
if ($showData.materials) {
  Write-Host "   Found: $($showData.materials.Count) material(s)" -ForegroundColor Green
  foreach ($mat in $showData.materials) {
    Write-Host "     - $($mat.title)" -ForegroundColor Cyan
  }
} else {
  Write-Host "   ERROR: No materials returned!" -ForegroundColor Red
}

# Send notification to all
Write-Host "`n4. SEND BROADCAST NOTIFICATION" -ForegroundColor Cyan
$notifyResp = Invoke-WebRequest -Uri "http://localhost:5000/ai/chat" `
  -Method Post -ContentType "application/json" `
  -Headers @{ Authorization = "Bearer $token" } `
  -Body '{"message":"send notification to all \"Assignment due tomorrow!\""}' `
  -UseBasicParsing
$notifyData = $notifyResp.Content | ConvertFrom-Json
Write-Host "   Status: $($notifyData.message)" -ForegroundColor Green

# Show notifications
Write-Host "`n5. VIEW NOTIFICATIONS" -ForegroundColor Cyan
$notifListResp = Invoke-WebRequest -Uri "http://localhost:5000/ai/chat" `
  -Method Post -ContentType "application/json" `
  -Headers @{ Authorization = "Bearer $token" } `
  -Body '{"message":"show notifications"}' `
  -UseBasicParsing
$notifData = $notifListResp.Content | ConvertFrom-Json
if ($notifData.notifications) {
  Write-Host "   Found: $($notifData.notifications.Count) notification(s)" -ForegroundColor Green
  foreach ($notif in $notifData.notifications) {
    Write-Host "     - $($notif.message)" -ForegroundColor Cyan
  }
} else {
  Write-Host "   None yet" -ForegroundColor Gray
}

Write-Host "`n=== TEST COMPLETE ===" -ForegroundColor Cyan
