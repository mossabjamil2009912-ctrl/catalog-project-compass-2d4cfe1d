#!/usr/bin/env bash
# Full Lovable Cloud exports must use the product's Export data control.
set -euo pipefail
printf '%s\n' 'Export current data in Lovable: More → Database → Manage → Settings → Export data.'
printf '%s\n' 'Upload that export to the project chat to archive it in backup/database.'
printf '%s\n' 'Existing CSV snapshots remain unchanged. This script does not refresh live data.'
