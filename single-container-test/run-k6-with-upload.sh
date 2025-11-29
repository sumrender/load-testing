#!/bin/bash

# Set environment variables for k6 HTML report
export K6_WEB_DASHBOARD=true
export K6_WEB_DASHBOARD_EXPORT=report.html

# Run k6 with HTML report generation
k6 run /scripts/script.js

# Check if report was generated
if [ -f "report.html" ]; then
    echo "HTML report generated successfully"
    
    # Upload to Azure Storage using Azure CLI
    az storage blob upload \
        --account-name loadteststoragerg \
        --container-name k6-reports \
        --name "report-$(date +%Y%m%d-%H%M%S).html" \
        --file report.html \
        --auth-mode key \
        --account-key ACCOUNT-KEY-ADD-HERE
    
    echo "Report uploaded to Azure Storage"
else
    echo "HTML report generation failed"
    exit 1
fi 