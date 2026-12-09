
const data = $input.first().json;

// Allow manual workflow tests
if (!data.telegram_update_id && !data.chat_id) {
  return [{ json: data }];
}

// Persistent workflow storage
const storage = $getWorkflowStaticData('node');

if (!storage.processedUpdates) {
  storage.processedUpdates = {};
}

const now = Date.now();
const retention = 7 * 24 * 60 * 60 * 1000;

// Remove records older than 7 days
for (const key of Object.keys(storage.processedUpdates)) {
  if (now - storage.processedUpdates[key] > retention) {
    delete storage.processedUpdates[key];
  }
}

// Generate a unique message identifier
const key = data.telegram_update_id
  ? `update_${data.telegram_update_id}`
  : `message_${data.chat_id}_${data.telegram_message_id}`;

// Stop duplicate messages
if (storage.processedUpdates[key]) {
  return [];
}

// Register the new message
storage.processedUpdates[key] = now;

// Continue normal workflow
return [{
  json: {
    ...data,
    duplicate_detected: false,
    duplicate_check_status: "PASSED",
    deduplication_key: key
  }
}];
