try {
    $response = Invoke-RestMethod -Uri "http://localhost:8080/api/score/update" -Method Post -ContentType "application/json" -Body '{"xp": 100, "activityType": "quiz"}'
    Write-Host "SUCCESS:"
    Write-Host $response
} catch {
    Write-Host "CAUGHT ERROR:"
    if ($_.Exception.Response) {
        $stream = $_.Exception.Response.GetResponseStream()
        if ($stream) {
            $reader = New-Object System.IO.StreamReader($stream)
            $body = $reader.ReadToEnd()
            Write-Host "BODY: $body"
        }
    } else {
        Write-Host "NO RESPONSE: $_"
    }
}
