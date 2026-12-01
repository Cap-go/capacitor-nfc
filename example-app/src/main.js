// @capgo/capacitor-updater has no Capacitor 9 release yet. No-op stand-in for the example app until it does.
const CapacitorUpdater = {
  notifyAppReady: async () => undefined,
};
import { Capacitor } from '@capacitor/core';
import './style.css';
import { CapacitorNfc } from '@capgo/capacitor-nfc';

const statusIndicator = document.getElementById('status-indicator');
const sessionIndicator = document.getElementById('session-indicator');
const logOutput = document.getElementById('log-output');
const startButton = document.getElementById('start-scan');
const stopButton = document.getElementById('stop-scan');
const clearButton = document.getElementById('clear-log');
const writeButton = document.getElementById('write-text');
const transceiveButton = document.getElementById('transceive-btn');
const transceiveInput = document.getElementById('transceive-input');
const textInput = document.getElementById('text-input');
const langInput = document.getElementById('lang-input');

let sessionActive = false;
let sessionInvalidateAfterFirstRead = true;
const logBuffer = [];
const LOG_LIMIT = 40;

function appendLog(message, data) {
  const timestamp = new Date().toLocaleTimeString();
  const formatted = data
    ? `${timestamp}  ${message}\n${JSON.stringify(data, null, 2)}`
    : `${timestamp}  ${message}`;
  logBuffer.unshift(formatted);
  if (logBuffer.length > LOG_LIMIT) {
    logBuffer.pop();
  }
  logOutput.textContent = logBuffer.join('\n\n');
}

function updateStatusIndicator(status) {
  statusIndicator.classList.remove('status-active', 'status-inactive', 'status-unknown');
  switch (status) {
    case 'NFC_OK':
      statusIndicator.classList.add('status-active');
      statusIndicator.textContent = 'Enabled';
      break;
    case 'NFC_DISABLED':
      statusIndicator.classList.add('status-inactive');
      statusIndicator.textContent = 'Disabled';
      break;
    case 'NO_NFC':
      statusIndicator.classList.add('status-inactive');
      statusIndicator.textContent = 'Unavailable';
      break;
    default:
      statusIndicator.classList.add('status-unknown');
      statusIndicator.textContent = status ?? 'Unknown';
      break;
  }
}

function updateSessionIndicator(active) {
  sessionIndicator.classList.remove('status-active', 'status-inactive', 'status-unknown');
  if (active) {
    sessionIndicator.classList.add('status-active');
    sessionIndicator.textContent = 'Scanning';
  } else {
    sessionIndicator.classList.add('status-inactive');
    sessionIndicator.textContent = 'Idle';
  }
}

function encodeTextRecord(text, languageCode) {
  const encoder = new TextEncoder();
  const lang = (languageCode || 'en').trim().toLowerCase().slice(0, 8);
  const langBytes = encoder.encode(lang);
  const textBytes = encoder.encode(text);

  if (langBytes.length > 0x3f) {
    throw new Error('Language code must be at most 63 bytes.');
  }

  const payload = new Uint8Array(1 + langBytes.length + textBytes.length);
  payload[0] = langBytes.length & 0x3f; // UTF-8 encoding with language length
  payload.set(langBytes, 1);
  payload.set(textBytes, 1 + langBytes.length);

  return {
    tnf: 0x01,
    type: [0x54], // 'T'
    id: [],
    payload: Array.from(payload),
  };
}

async function refreshStatus() {
  try {
    const { status } = await CapacitorNfc.getStatus();
    updateStatusIndicator(status);
  } catch (error) {
    appendLog('⚠️ Failed to load status', error);
    updateStatusIndicator('Unknown');
  }
}

function parseByteList(text) {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (parts.length === 0) {
    throw new Error('Provide at least one byte value.');
  }
  return parts.map((part) => {
    if (!/^\d+$/.test(part)) {
      throw new Error(`Invalid byte value: ${part}`);
    }
    const value = Number.parseInt(part, 10);
    if (!Number.isFinite(value) || value < 0 || value > 255) {
      throw new Error(`Invalid byte value: ${part}`);
    }
    return value;
  });
}

startButton.addEventListener('click', async () => {
  try {
    sessionInvalidateAfterFirstRead = false;
    const startOptions = {
      invalidateAfterFirstRead: false,
      alertMessage: 'Hold an NFC tag near the top of your device.',
    };
    if (Capacitor.getPlatform() === 'ios') {
      startOptions.iosSessionType = 'tag';
    }
    await CapacitorNfc.startScanning(startOptions);
    sessionActive = true;
    updateSessionIndicator(true);
    appendLog('✅ Started scanning');
  } catch (error) {
    appendLog('❌ Unable to start scanning', error);
  }
});

stopButton.addEventListener('click', async () => {
  try {
    await CapacitorNfc.stopScanning();
    sessionActive = false;
    updateSessionIndicator(false);
    appendLog('🛑 Scanning stopped');
  } catch (error) {
    appendLog('❌ Unable to stop scanning', error);
  }
});

clearButton.addEventListener('click', () => {
  logBuffer.length = 0;
  logOutput.textContent = 'Waiting for events…';
});

transceiveButton.addEventListener('click', async () => {
  try {
    const data = parseByteList(transceiveInput.value);
    const { response } = await CapacitorNfc.transceive({ data });
    appendLog('📨 transceive response', { response });
  } catch (error) {
    appendLog('❌ transceive failed', { message: error?.message ?? String(error) });
  }
});

writeButton.addEventListener('click', async () => {
  const text = textInput.value.trim();
  const lang = langInput.value.trim() || 'en';

  if (!text) {
    appendLog('⚠️ Provide text before writing a record.');
    return;
  }

  try {
    const record = encodeTextRecord(text, lang);
    await CapacitorNfc.write({
      allowFormat: true,
      records: [record],
    });
    appendLog('✅ Text record written to tag.');
  } catch (error) {
    appendLog('❌ Failed to write tag', error);
  }
});

CapacitorNfc.addListener('nfcEvent', async (event) => {
  sessionActive = true;
  updateSessionIndicator(true);
  appendLog('📡 Tag discovered', event);

  if (sessionInvalidateAfterFirstRead) {
    try {
      await CapacitorNfc.stopScanning();
      sessionActive = false;
      updateSessionIndicator(false);
      appendLog('🛑 Scanning stopped after reading tag');
    } catch (error) {
      appendLog('⚠️ Failed to stop scanning after reading tag', error);
    }
  } else {
    appendLog('ℹ️ Tag ready for writing — keep it on the reader and tap Write.');
  }
});

CapacitorNfc.addListener('nfcStateChange', (event) => {
  updateStatusIndicator(event?.status);
  appendLog('⚙️ Adapter state changed', event);
});

(async () => {
  await refreshStatus();
  try {
    const { version } = await CapacitorNfc.getPluginVersion();
    appendLog(`ℹ️ Using native plugin version ${version}`);
  } catch (error) {
    appendLog('⚠️ Unable to read plugin version', error);
  }
  try {
    const { supported } = await CapacitorNfc.isSupported();
    if (supported) {
      appendLog('✅ NFC hardware is available on this device');
    } else {
      appendLog('⚠️ NFC hardware is not available on this device');
    }
  } catch (error) {
    appendLog('⚠️ Unable to check NFC hardware support', error);
  }
})();

if (Capacitor.isNativePlatform()) {
  CapacitorUpdater.notifyAppReady().catch((error) => {
    console.error('Capgo notifyAppReady failed', error);
  });
}
