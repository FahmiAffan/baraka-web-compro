#!/usr/bin/env bash
# Ringkasan pesan log yang paling sering muncul (mencari sumber banjir log).
echo "== top units by journal volume (last 60m) =="
journalctl --since "-60min" --no-pager -o json 2>/dev/null \
  | grep -o '"_SYSTEMD_UNIT":"[^"]*"' | sort | uniq -c | sort -rn | head -10
echo
echo "== top repeated messages (syslog, stripped) =="
awk '{ $1=""; $2=""; $3=""; print }' /var/log/syslog 2>/dev/null \
  | sed 's/[0-9]\+//g' | sort | uniq -c | sort -rn | head -10
echo
echo "== log sizes =="
du -sh /var/log/journal /var/log/syslog /var/log/kern.log /var/log/daemon.log 2>/dev/null
echo
echo "== disk =="
df -h /
