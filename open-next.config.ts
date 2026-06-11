import { defineCloudflareConfig } from '@opennextjs/cloudflare'

// This app is fully dynamic (no ISR / no cached routes), so the default config is all
// it needs — no incremental cache override / R2 bucket required.
export default defineCloudflareConfig()
