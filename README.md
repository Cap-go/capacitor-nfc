# Capacitor NFC Plugin: Read and Write NFC Tags

Read and write NFC tags from your Capacitor app on iOS and Android. A modern Capacitor port of the battle-tested phonegap-nfc plugin.

`@capgo/capacitor-nfc` is a Capacitor plugin for iOS and Android, usable in Ionic and plain Capacitor apps.

<a href="https://capgo.app/?ref=plugin_nfc"><img src="https://capgo.app/readme-banner.svg?repo=Cap-go/capacitor-nfc" alt="Capgo - Build Capacitor apps with AI, ship updates instantly" /></a>

<div align="center">
  <p><b>Capgo</b>: push fixes to your Capacitor users in minutes, build signed iOS and Android apps without a Mac, and roll back in one click.</p>
  <h2><a href="https://capgo.app/register/?ref=plugin_nfc">➡️ Get started for free</a></h2>
  <p>14-day free trial. No credit card required</p>
</div>

> 🤖 **Building with an AI coding agent?** Install [Capgo skills](https://capgo.app/skills/?ref=plugin_nfc) so Claude Code, Codex, Cursor, Copilot, or Gemini CLI know how to install and use `@capgo/capacitor-nfc` in your Capacitor app: `npx skills add Cap-go/capgo-skills`. Then ask your agent: *"Add @capgo/capacitor-nfc to my Capacitor app and wire it up."* [Agent setup guides](https://capgo.app/agents/?ref=plugin_nfc) · [Hosted MCP](https://capgo.app/docs/ai/mcp/?ref=plugin_nfc)

<p align="center">
  <img src="https://raw.githubusercontent.com/Cap-go/capacitor-nfc/main/assets/github-social-preview.png" alt="@capgo/capacitor-nfc for Capacitor apps" width="300" />
</p>

## Built and maintained with AI

We build, improve and fix our plugins with heavy use of AI, so issues usually get fixed in under a day and pull requests get feedback the same day. A human still reviews, tests and merges 50+ pull requests daily.

- Most plugin issues get a fix pull request the same day, often within a couple of hours, and are usually resolved in one to two days.
- Every pull request goes through our AI review system, usually within minutes.
- Our AI pre-checks tests, code review, conventions and security, then a human reviews, tests and merges.
- A human, Martin, reviews, tests and merges 50+ pull requests every day.
- In the last 90 days, 95% of plugin issues were resolved.

[Learn more about how we build with AI](https://capgo.app/docs/plugins/ai-engineering/)

## Key features

- **Scan tags**: `startScanning()` and `stopScanning()`, with `tagDiscovered` and `nfcEvent` listeners.
- **Write NDEF**: `write()` sends NDEF records to the last discovered tag. On iOS, keep the session open with `invalidateAfterFirstRead: false`.
- **Tag management**: `erase()`, plus `makeReadOnly()` on Android.
- **Adapter status**: `isSupported()`, `getStatus()`, `showSettings()` and the `nfcStateChange` event.
- **iOS session options**: NDEF or tag sessions, polling options and a custom alert message.
- **Android P2P**: `share()` and `unshare()` for peer-to-peer messages, before Android 10 only.
- **Platforms**: iOS and Android. iOS uses Core NFC, Android uses `NfcAdapter`. Not available on web.

Native NFC tag detection, reading, and writing for Capacitor apps on iOS and Android.

Modern Capacitor port of the battle-tested [phonegap-nfc](https://github.com/chariotsolutions/phonegap-nfc) plugin, aligned with Capgo conventions and tooling.

<a id="supported-tag-types"></a>

## Supported NFC tag types

- **Standard NFC Forum Tags** (Type 1-4)
- **MIFARE Ultralight** - Full support for reading NDEF data from MIFARE Ultralight tags, including EV1 and NTAG variants. The plugin automatically detects MIFARE Ultralight cards and extracts NDEF messages in addition to standard NFC tags.

## Documentation

Read the full [Capacitor NFC plugin documentation](https://capgo.app/docs/plugins/nfc/) on the Capgo docs, or start with the [Capacitor NFC getting started guide](https://capgo.app/docs/plugins/nfc/getting-started/). The TypeScript definitions (`src/definitions.ts`) and the included example app also show the full API.

Moving from Cordova? Follow the [phonegap-nfc to Capacitor migration guide](https://capgo.app/blog/phonegap-nfc-alternative/).

<a id="compatibility"></a>

## Capacitor version compatibility

| Plugin version | Capacitor compatibility | Maintained |
| -------------- | ----------------------- | ---------- |
| v9.\*.\* | v9.\*.\* | ✅ |
| v8.\*.\* | v8.\*.\* | On demand |
| v7.\*.\*       | v7.\*.\*                | On demand   |
| v6.\*.\*       | v6.\*.\*                | ❌          |
| v5.\*.\*       | v5.\*.\*                | ❌          |

> **Note:** The major version of this plugin follows the major version of Capacitor. Use the version that matches your Capacitor installation (e.g., plugin v9 for Capacitor 9). Only the latest major version is actively maintained.

<a id="install"></a>

## Install the Capacitor NFC plugin

You can use our AI-Assisted Setup to install the plugin. Add the Capgo skills to your AI tool using the following command:

```bash
npx skills add https://github.com/cap-go/capacitor-skills --skill capacitor-plugins
```

Then use the following prompt:

```text
Use the `capacitor-plugins` skill from `cap-go/capacitor-skills` to install the `@capgo/capacitor-nfc` plugin in my project.
```

If you prefer Manual Setup, install the plugin by running the following commands and follow the platform-specific instructions below:

```bash
npm install @capgo/capacitor-nfc
npx cap sync
```

Remember to add the required platform configuration:

- **Android:** ensure your `AndroidManifest.xml` declares the `android.permission.NFC` permission.
- **iOS:** add `NFCReaderUsageDescription` to your app `Info.plist` to explain why NFC access is needed.
- **iOS (`iosSessionType: 'tag'`):** to use the tag session type you must also add the `Near Field Communication Tag Reader Session Formats` entitlement (`com.apple.developer.nfc.readersession.formats`) to your app's entitlements file and include the `TAG` format (and optionally `NDEF`). Without this entitlement the session will fail to start.

<a id="usage"></a>

## Read and write NFC tags with Capacitor

### Checking NFC hardware support

Before attempting to use NFC features, you can check if the device has NFC hardware:

```ts
import { CapacitorNfc } from '@capgo/capacitor-nfc';

const { supported } = await CapacitorNfc.isSupported();
if (!supported) {
  console.warn('This device does not have NFC hardware');
  // Hide NFC features in your UI
} else {
  // Check if NFC is currently enabled
  const { status } = await CapacitorNfc.getStatus();
  if (status === 'NFC_DISABLED') {
    console.warn('NFC is disabled. Prompt user to enable it.');
    // Optionally show settings button
  }
}
```

### Reading NDEF tags (default behavior)

```ts
import { CapacitorNfc } from '@capgo/capacitor-nfc';

await CapacitorNfc.startScanning({
  invalidateAfterFirstRead: false, // keep the session open so we can write later
  alertMessage: 'Hold a tag near the top of your device.',
});

const listener = await CapacitorNfc.addListener('nfcEvent', (event) => {
  console.info('Tag type:', event.type);
  console.info('First record:', event.tag?.ndefMessage?.[0]);
});

// Later, write a simple text record back to the tag
const encoder = new TextEncoder();
const langBytes = Array.from(encoder.encode('en'));
const textBytes = Array.from(encoder.encode('Hello Capgo'));
const payload = [langBytes.length & 0x3f, ...langBytes, ...textBytes];

await CapacitorNfc.write({
  allowFormat: true,
  records: [
    {
      tnf: 0x01,
      type: [0x54], // 'T'
      id: [],
      payload,
    },
  ],
});

await listener.remove();
await CapacitorNfc.stopScanning();
```

### Reading raw tags (iOS) - Get UID from unformatted tags

```ts
import { CapacitorNfc } from '@capgo/capacitor-nfc';

// Use 'tag' session type to read raw (non-NDEF) tags
await CapacitorNfc.startScanning({
  iosSessionType: 'tag', // Enable raw tag reading on iOS
  alertMessage: 'Hold your card near the device',
});

const listener = await CapacitorNfc.addListener('nfcEvent', (event) => {
  console.info('Tag detected:', event.type); // 'tag' or 'ndef'
  
  // Read the UID (identifier) - works for both NDEF and raw tags
  if (event.tag?.id) {
    const uid = event.tag.id.map(byte => byte.toString(16).padStart(2, '0').toUpperCase()).join(':');
    console.info('Tag UID:', uid); // e.g., "04:A1:B2:C3:D4:E5:F6"
  }
  
  // If the tag has NDEF data, it will also be available
  if (event.tag?.ndefMessage) {
    console.info('NDEF records:', event.tag.ndefMessage);
  }
});

await listener.remove();
await CapacitorNfc.stopScanning();
```

### Handling iOS session endings

Listen for `nfcSessionEnd` to distinguish a user cancellation from a session timeout or another Core NFC error. The event is available for both `ndef` and `tag` iOS sessions. A normal first-read completion does not emit this event.

```ts
const sessionEndListener = await CapacitorNfc.addListener('nfcSessionEnd', ({ reason }) => {
  if (reason === 'userCancelled') {
    return;
  }

  console.warn(reason === 'sessionTimeout' ? 'No tag detected. Try again.' : 'The NFC session failed.');
});

// Later, when the listener is no longer needed
await sessionEndListener.remove();
```

## Migrating from v8 to v9

v9 of `@capgo/capacitor-nfc` targets Capacitor 9. Update Capacitor and this plugin together, then sync the native projects:

```bash
npm install @capacitor/core@^9.0.0 @capacitor/cli@^9.0.0 @capacitor/ios@^9.0.0 @capacitor/android@^9.0.0 @capgo/capacitor-nfc@^9.0.0
npx cap sync
```

Capacitor 9 needs Node.js 24+, iOS 16+ (Xcode 27) and Android minSdk 26 / compileSdk 37. Follow the official [Capacitor 9 update guide](https://capacitorjs.com/docs/updating/9-0) for the app side changes.

No plugin API was removed: the JavaScript API of v9 is the same as v8.

<a id="api"></a>

## Capacitor NFC plugin API

<docgen-index>

* [`startScanning(...)`](#startscanning)
* [`stopScanning()`](#stopscanning)
* [`write(...)`](#write)
* [`erase()`](#erase)
* [`makeReadOnly()`](#makereadonly)
* [`transceive(...)`](#transceive)
* [`share(...)`](#share)
* [`unshare()`](#unshare)
* [`getStatus()`](#getstatus)
* [`showSettings()`](#showsettings)
* [`getPluginVersion()`](#getpluginversion)
* [`isSupported()`](#issupported)
* [`addListener('nfcEvent', ...)`](#addlistenernfcevent-)
* [`addListener('tagDiscovered' | 'ndefDiscovered' | 'ndefMimeDiscovered' | 'ndefFormatableDiscovered', ...)`](#addlistenertagdiscovered--ndefdiscovered--ndefmimediscovered--ndefformatablediscovered-)
* [`addListener('nfcStateChange', ...)`](#addlistenernfcstatechange-)
* [`addListener('nfcSessionEnd', ...)`](#addlistenernfcsessionend-)
* [Interfaces](#interfaces)
* [Type Aliases](#type-aliases)

</docgen-index>

<docgen-api>
<!--Update the source file JSDoc comments and rerun docgen to update the docs below-->

Public API surface for the Capacitor NFC plugin.

The interface intentionally mirrors the behaviour of the reference PhoneGap
implementation to ease migration while embracing idiomatic Capacitor APIs.

### startScanning(...)

```typescript
startScanning(options?: StartScanningOptions | undefined) => Promise<void>
```

Starts listening for NFC tags.

| Param         | Type                                                                  |
| ------------- | --------------------------------------------------------------------- |
| **`options`** | <code><a href="#startscanningoptions">StartScanningOptions</a></code> |

--------------------


### stopScanning()

```typescript
stopScanning() => Promise<void>
```

Stops the ongoing NFC scanning session.

--------------------


### write(...)

```typescript
write(options: WriteTagOptions) => Promise<void>
```

Writes the provided NDEF records to the last discovered tag.

| Param         | Type                                                        |
| ------------- | ----------------------------------------------------------- |
| **`options`** | <code><a href="#writetagoptions">WriteTagOptions</a></code> |

--------------------


### erase()

```typescript
erase() => Promise<void>
```

Attempts to erase the last discovered tag by writing an empty NDEF message.

--------------------


### makeReadOnly()

```typescript
makeReadOnly() => Promise<void>
```

Attempts to make the last discovered tag read-only.

--------------------


### transceive(...)

```typescript
transceive(options: TransceiveOptions) => Promise<TransceiveResult>
```

Sends a raw command to the last discovered tag while it remains in the field.

On Android, uses `NfcV` or `NfcA` on the same tag as {@link CapacitorNfcPlugin.write}.
On iOS, requires an active tag reader session (`iosSessionType: 'tag'`) with
`invalidateAfterFirstRead: false`, and uses ISO 15693 or MIFARE commands on the connected tag.

| Param         | Type                                                            |
| ------------- | --------------------------------------------------------------- |
| **`options`** | <code><a href="#transceiveoptions">TransceiveOptions</a></code> |

**Returns:** <code>Promise&lt;<a href="#transceiveresult">TransceiveResult</a>&gt;</code>

--------------------


### share(...)

```typescript
share(options: ShareTagOptions) => Promise<void>
```

Shares an NDEF message with another device via peer-to-peer (Android only).

| Param         | Type                                                        |
| ------------- | ----------------------------------------------------------- |
| **`options`** | <code><a href="#sharetagoptions">ShareTagOptions</a></code> |

--------------------


### unshare()

```typescript
unshare() => Promise<void>
```

Stops sharing previously provided NDEF message (Android only).

--------------------


### getStatus()

```typescript
getStatus() => Promise<{ status: NfcStatus; }>
```

Returns the current NFC adapter status.

**Returns:** <code>Promise&lt;{ status: <a href="#nfcstatus">NfcStatus</a>; }&gt;</code>

--------------------


### showSettings()

```typescript
showSettings() => Promise<void>
```

Opens the system settings page where the user can enable NFC.

--------------------


### getPluginVersion()

```typescript
getPluginVersion() => Promise<{ version: string; }>
```

Returns the version string baked into the native plugin.

**Returns:** <code>Promise&lt;{ version: string; }&gt;</code>

--------------------


### isSupported()

```typescript
isSupported() => Promise<{ supported: boolean; }>
```

Checks whether the device has NFC hardware support.

Returns `true` if NFC hardware is present on the device, regardless of
whether NFC is currently enabled or disabled. Returns `false` if the
device does not have NFC hardware.

Use this method to determine if NFC features should be shown in your
app's UI. To check if NFC is currently enabled, use `getStatus()`.

**Returns:** <code>Promise&lt;{ supported: boolean; }&gt;</code>

--------------------


### addListener('nfcEvent', ...)

```typescript
addListener(eventName: 'nfcEvent', listenerFunc: (event: NfcEvent) => void) => Promise<PluginListenerHandle>
```

| Param              | Type                                                              |
| ------------------ | ----------------------------------------------------------------- |
| **`eventName`**    | <code>'nfcEvent'</code>                                           |
| **`listenerFunc`** | <code>(event: <a href="#nfcevent">NfcEvent</a>) =&gt; void</code> |

**Returns:** <code>Promise&lt;<a href="#pluginlistenerhandle">PluginListenerHandle</a>&gt;</code>

--------------------


### addListener('tagDiscovered' | 'ndefDiscovered' | 'ndefMimeDiscovered' | 'ndefFormatableDiscovered', ...)

```typescript
addListener(eventName: 'tagDiscovered' | 'ndefDiscovered' | 'ndefMimeDiscovered' | 'ndefFormatableDiscovered', listenerFunc: (event: NfcEvent) => void) => Promise<PluginListenerHandle>
```

| Param              | Type                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| **`eventName`**    | <code>'tagDiscovered' \| 'ndefDiscovered' \| 'ndefMimeDiscovered' \| 'ndefFormatableDiscovered'</code> |
| **`listenerFunc`** | <code>(event: <a href="#nfcevent">NfcEvent</a>) =&gt; void</code>                                      |

**Returns:** <code>Promise&lt;<a href="#pluginlistenerhandle">PluginListenerHandle</a>&gt;</code>

--------------------


### addListener('nfcStateChange', ...)

```typescript
addListener(eventName: 'nfcStateChange', listenerFunc: (event: NfcStateChangeEvent) => void) => Promise<PluginListenerHandle>
```

| Param              | Type                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------- |
| **`eventName`**    | <code>'nfcStateChange'</code>                                                           |
| **`listenerFunc`** | <code>(event: <a href="#nfcstatechangeevent">NfcStateChangeEvent</a>) =&gt; void</code> |

**Returns:** <code>Promise&lt;<a href="#pluginlistenerhandle">PluginListenerHandle</a>&gt;</code>

--------------------


### addListener('nfcSessionEnd', ...)

```typescript
addListener(eventName: 'nfcSessionEnd', listenerFunc: (event: NfcSessionEndEvent) => void) => Promise<PluginListenerHandle>
```

| Param              | Type                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------- |
| **`eventName`**    | <code>'nfcSessionEnd'</code>                                                          |
| **`listenerFunc`** | <code>(event: <a href="#nfcsessionendevent">NfcSessionEndEvent</a>) =&gt; void</code> |

**Returns:** <code>Promise&lt;<a href="#pluginlistenerhandle">PluginListenerHandle</a>&gt;</code>

--------------------


### Interfaces


#### StartScanningOptions

Options controlling the behaviour of {@link CapacitorNfcPlugin.startScanning}.

| Prop                           | Type                               | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------ | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`invalidateAfterFirstRead`** | <code>boolean</code>               | iOS-only: closes the NFC session automatically after the first successful tag read. Defaults to `true`.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **`alertMessage`**             | <code>string</code>                | iOS-only: custom message displayed in the NFC system sheet while scanning.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **`iosSessionType`**           | <code>'tag' \| 'ndef'</code>       | iOS-only: session type to use for NFC scanning. - `'ndef'`: Uses NFCNDEFReaderSession (default). Only detects NDEF-formatted tags. - `'tag'`: Uses NFCTagReaderSession. Detects both NDEF and non-NDEF tags (e.g., raw MIFARE tags). Allows reading UID from unformatted tags. **Requires** the `Near Field Communication Tag Reader Session Formats` entitlement in your app with the `TAG` format included. Without it the session will fail to start and the promise will reject with a `NO_NFC` error code. Defaults to `'ndef'` for backward compatibility. |
| **`iosPollingOptions`**        | <code>NfcIosPollingOption[]</code> | iOS-only: polling options to use for NFC scanning. Defaults to `['iso14443', 'iso15693']`. Apps that scan FeliCa tags can opt in to `'iso18092'` after configuring the required FeliCa entitlement and system codes.                                                                                                                                                                                                                                                                                                                                             |
| **`androidReaderModeFlags`**   | <code>number</code>                | Android-only: raw flags passed to `NfcAdapter.enableReaderMode`. Defaults to enabling all tag types and Android's NDEF discovery so that detected tags remain available for writing and formatting.                                                                                                                                                                                                                                                                                                                                                              |


#### WriteTagOptions

Options used when writing an NDEF message on the current tag.

| Prop              | Type                      | Description                                                                                          |
| ----------------- | ------------------------- | ---------------------------------------------------------------------------------------------------- |
| **`records`**     | <code>NdefRecord[]</code> | Array of records that compose the NDEF message to be written.                                        |
| **`allowFormat`** | <code>boolean</code>      | When `true`, the plugin attempts to format NDEF-formattable tags before writing. Defaults to `true`. |


#### NdefRecord

JSON structure representing a single NDEF record.

Mirrors the data format returned by the legacy Cordova implementation and
uses integer arrays instead of strings to preserve the original payload
bytes.

| Prop          | Type                  | Description                                             |
| ------------- | --------------------- | ------------------------------------------------------- |
| **`tnf`**     | <code>number</code>   | Type Name Format identifier.                            |
| **`type`**    | <code>number[]</code> | Type field expressed as an array of byte values.        |
| **`id`**      | <code>number[]</code> | Record identifier expressed as an array of byte values. |
| **`payload`** | <code>number[]</code> | Raw payload expressed as an array of byte values.       |


#### TransceiveResult

Result of a successful {@link CapacitorNfcPlugin.transceive} call.

| Prop           | Type                  | Description                                                                                         |
| -------------- | --------------------- | --------------------------------------------------------------------------------------------------- |
| **`response`** | <code>number[]</code> | Raw response frame from the tag (ISO 15693 responses include the response flags as the first byte). |


#### TransceiveOptions

Options for sending a raw command to the current tag.

| Prop          | Type                                                      | Description                                                                                                                                                                                                                         |
| ------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`data`**    | <code>number[]</code>                                     | Raw request frame without CRC. For ISO 15693 (`nfcV`), the first byte is the request flags and the second byte is the command code, followed by any command parameters. The response includes the response flags as the first byte. |
| **`tech`**    | <code><a href="#transceivetech">TransceiveTech</a></code> | Which technology to use. Defaults to the technology detected for the current tag.                                                                                                                                                   |
| **`timeout`** | <code>number</code>                                       | Android only: transceive timeout in milliseconds for NFC-A (`nfcA`). Ignored for ISO 15693 (`nfcV`).                                                                                                                                |


#### ShareTagOptions

Options used when sharing an NDEF message with another device using Android Beam / P2P mode.

| Prop          | Type                      |
| ------------- | ------------------------- |
| **`records`** | <code>NdefRecord[]</code> |


#### PluginListenerHandle

| Prop         | Type                                      |
| ------------ | ----------------------------------------- |
| **`remove`** | <code>() =&gt; Promise&lt;void&gt;</code> |


#### NfcEvent

Generic NFC discovery event dispatched by the plugin.

| Prop       | Type                                                  |
| ---------- | ----------------------------------------------------- |
| **`type`** | <code><a href="#nfceventtype">NfcEventType</a></code> |
| **`tag`**  | <code><a href="#nfctag">NfcTag</a></code>             |


#### NfcTag

Representation of the full tag information returned by the native layers.

Supports standard NFC Forum tags as well as MIFARE Ultralight cards (including
EV1 and NTAG variants). NDEF data is automatically extracted from MIFARE Ultralight
tags when available.

| Prop                  | Type                              | Description                                                                            |
| --------------------- | --------------------------------- | -------------------------------------------------------------------------------------- |
| **`id`**              | <code>number[]</code>             | Raw identifier bytes for the tag.                                                      |
| **`techTypes`**       | <code>string[]</code>             | List of Android tech strings (e.g. `android.nfc.tech.Ndef`).                           |
| **`type`**            | <code>string \| null</code>       | Human readable tag type when available (e.g. `NFC Forum Type 2`, `MIFARE Ultralight`). |
| **`maxSize`**         | <code>number \| null</code>       | Maximum writable size in bytes for tags that expose NDEF information.                  |
| **`isWritable`**      | <code>boolean \| null</code>      | Indicates whether the tag can be written to.                                           |
| **`canMakeReadOnly`** | <code>boolean \| null</code>      | Indicates whether the tag can be permanently locked.                                   |
| **`ndefMessage`**     | <code>NdefRecord[] \| null</code> | Array of NDEF records discovered on the tag.                                           |


#### NfcStateChangeEvent

Event emitted whenever the NFC adapter availability changes.

| Prop          | Type                                            |
| ------------- | ----------------------------------------------- |
| **`status`**  | <code><a href="#nfcstatus">NfcStatus</a></code> |
| **`enabled`** | <code>boolean</code>                            |


#### NfcSessionEndEvent

Event emitted when an iOS NFC reader session ends.

This event is not emitted when a session closes normally after its first successful read.

| Prop         | Type                                                              |
| ------------ | ----------------------------------------------------------------- |
| **`reason`** | <code>'userCancelled' \| 'sessionTimeout' \| 'invalidated'</code> |


### Type Aliases


#### NfcIosPollingOption

iOS-specific polling options for NFC scanning sessions.
These options determine the type of tags that a reader session
should detect during a polling sequence.

- 'iso14443': Polls for ISO 14443 tags
- 'iso15693': Polls for ISO 15693 tags
- 'iso18092': Polls for ISO 18092 tags
- 'pace': Polls for PACE tags (available on iOS 16 and later)

<code>'iso14443' | 'iso15693' | 'iso18092' | 'pace'</code>


#### TransceiveTech

NFC technology used for {@link CapacitorNfcPlugin.transceive}.

- `nfcV`: ISO 15693 (for example ST25DV).
- `nfcA`: NFC-A / MIFARE (for example NTAG I2C plus).

<code>'nfcV' | 'nfcA'</code>


#### NfcStatus

Possible NFC adapter states returned by {@link CapacitorNfcPlugin.getStatus}.

Matches the constants provided by the original PhoneGap NFC plugin for
compatibility with existing applications.

<code>'NFC_OK' | 'NO_NFC' | 'NFC_DISABLED' | 'NDEF_PUSH_DISABLED'</code>


#### NfcEventType

Event type describing the kind of NFC discovery that happened.

- `tag`: A generic NFC tag (no NDEF payload).
- `ndef`: A tag exposing an NDEF payload.
- `ndef-mime`: An NDEF tag that matched one of the MIME type filters.
- `ndef-formatable`: A tag that can be formatted to NDEF.

<code>'tag' | 'ndef' | 'ndef-mime' | 'ndef-formatable'</code>

</docgen-api>
