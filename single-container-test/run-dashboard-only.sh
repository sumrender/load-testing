#!/bin/bash

# Run K6 dashboard only (without executing tests)
# This keeps the dashboard open indefinitely
export K6_WEB_DASHBOARD=true

# Run k6 with just the dashboard, no test execution
k6 run --no-usage-report --no-summary --no-json-summary <(echo "export default function() {};") 