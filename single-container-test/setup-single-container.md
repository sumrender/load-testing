Create container

```
az container create \
  --resource-group load-test-rg \
  --name k6-web-report \
  --image grafana/k6:latest \
  --cpu 4 \
  --memory 8 \
  --os-type Linux \
  --ip-address Public \
  --ports 5665 \
  --restart-policy Never \
  --azure-file-volume-account-name loadteststoragerg \
  --azure-file-volume-account-key ADD-ACCOUNT-KEY-HERE \
  --azure-file-volume-share-name k6-scripts \
  --azure-file-volume-mount-path /scripts \
  --command-line "/bin/sh -c 'K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=/scripts/report.html k6 run /scripts/script.js'"
```

Show container IP
```
az container show --resource-group load-test-rg --name k6-web-report --query "ipAddress.ip" --output tsv
```

Follow logs
```
az container logs --resource-group load-test-rg --name k6-10k-test --follow
```


Local
```
k6 run tj-10k-10m.js 
```