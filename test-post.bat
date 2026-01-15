@echo off
REM Wrapper script to test POST endpoint with curl on Windows
REM Usage: call this script instead of using multi-line curl commands

if "%1"=="" (
    echo Usage: test-post.bat [endpoint] [json-body]
    echo.
    echo Examples:
    echo   test-post.bat /api/contract/load "{\"contractAddress\":\"0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f\"}"
    echo   test-post.bat /api/contract/call "{\"contractAddress\":\"0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f\",\"functionName\":\"allPairsLength\",\"args\":[]}"
    exit /b 1
)

set ENDPOINT=%1
set BODY=%2
set URL=http://localhost:3001%ENDPOINT%

echo Testing: %ENDPOINT%
echo Body: %BODY%
echo.

curl -X POST "%URL%" ^
  -H "Content-Type: application/json" ^
  -d "%BODY%"

echo.
