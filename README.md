# Input Assistant

<!-- PROFILE_CARD_START -->
<!-- Shared personal card will be added after the final image is supplied. Planned path: assets/profile-card.png -->
<!-- PROFILE_CARD_END -->

**A lightweight Tampermonkey userscript that helps make text entry more accessible.**

Input Assistant adds a floating panel to webpages. Users can prepare or paste text into the panel, focus a supported destination field, and have the script enter the text one character at a time. It is intended to reduce repetitive typing effort for people with motor difficulties, including hand tremors or reduced dexterity.

> **Status:** Version 1.0.0 is an early implementation. Compatibility varies by browser and website. Synthetic events are not trusted physical keyboard events, so the script cannot guarantee that it will work around paste restrictions or other website controls.

## Features

- Floating panel in the bottom-right corner of the page.
- Separate text area for preparing or pasting text.
- Character-by-character entry with a randomized delay of 50–120 ms.
- Start, pause/resume, and stop controls.
- Saves the panel text in the current website origin's `localStorage`.
- Uses native value setters for standard text inputs and textareas, followed by an `input` event.

## Installation

### 1. Install Tampermonkey

Install [Tampermonkey](https://www.tampermonkey.net/) for Chrome, Firefox, or Microsoft Edge.

### 2. Install Input Assistant

**Install from GitHub:**

1. Open [input-assistant.user.js](./input-assistant.user.js).
2. Open the **Raw** version.
3. Review the script in Tampermonkey and select **Install** when prompted.

Direct userscript URL:

[Install input-assistant.user.js](https://raw.githubusercontent.com/blvxx/Input-Assistant/main/input-assistant.user.js)

**Or install manually:**

1. Open the Tampermonkey Dashboard.
2. Select **Create a new script**.
3. Replace the editor contents with the contents of `input-assistant.user.js`.
4. Save the script.

### 3. Use it

1. Open a webpage containing a supported text field.
2. Enter or paste your text into the Input Assistant panel.
3. Click the destination `input[type="text"]` or `textarea` field.
4. Return to the panel and press **▶ Ввести**.
5. Press **⏸ Пауза** to pause or resume, or **⏹ Стоп** to stop.

The script captures the active field when Start is pressed. Select the destination field first, then press Start in the panel.

## Supported elements

The current implementation recognizes:

- `textarea`
- `input[type="text"]`
- Elements with `contenteditable` enabled (experimental)

Other input types, custom rich-text editors, shadow-DOM controls, and website-specific widgets are not guaranteed to work.

## How it works

1. Tampermonkey runs the userscript after the page becomes available.
2. Input Assistant injects its floating panel.
3. The user prepares text in the panel.
4. On Start, the script captures the currently focused supported element.
5. The script dispatches synthetic keyboard/input events and updates the field one character at a time.

## Accessibility

Input Assistant is an assistive input tool intended to make some web forms easier to use for people who find conventional typing difficult, including people with:

- Hand tremors
- Reduced finger or hand dexterity
- Repetitive-strain discomfort
- Other motor impairments that make repeated keystrokes difficult

Preparing text separately and entering it sequentially may reduce the amount of direct typing required.

**Accessibility should not depend solely on whether a website permits clipboard paste.** Input Assistant explores an alternative interaction method for supported fields.

This is an independent community project, not a medical device and not a replacement for professional assistive technology.

## Compatibility and limitations

- The userscript currently matches all HTTP and HTTPS websites (`*://*/*`). You can narrow the `@match` rule in the metadata header to selected websites.
- JavaScript-created keyboard and input events are synthetic and untrusted. Websites that require trusted physical keyboard input may ignore them.
- This is not a guaranteed bypass for clipboard restrictions, bot protection, anti-automation controls, or site security policies.
- Website frameworks and custom editors may handle input differently. React/Vue compatibility is not guaranteed.
- The current implementation appends to the field's existing value. It does not preserve the caret position or replace a selected range.
- Newline handling is basic and may not behave as expected in every supported element.
- The script has not been validated against every browser or website.

## Privacy

The userscript does not send prepared text to a remote service. It stores the panel contents in the browser's `localStorage` for the current website origin.

The script runs on every HTTP/HTTPS page by default. Review the source and permissions before installing it, and avoid entering sensitive information on untrusted websites.

## Configuration

The typing delay is configured near the top of `input-assistant.user.js`:

```javascript
const MIN_DELAY = 50;
const MAX_DELAY = 120;
```

Both values are milliseconds. Change them to adjust the minimum and maximum delay between characters.

To limit the script to selected websites, edit the metadata rule:

```javascript
// @match        *://*/*
```

## Roadmap

- [ ] Adjustable typing speed
- [ ] More reliable newline and caret-position handling
- [ ] Improved support for framework-controlled fields
- [ ] Improved contenteditable support
- [ ] Option to clear saved text
- [ ] Configurable panel position and appearance
- [ ] Browser and website compatibility testing
- [ ] Accessibility feedback and usability testing

## Contributing

Bug reports, feature suggestions, and accessibility feedback are welcome. When reporting an issue, include your browser and Tampermonkey versions, the type of field, the website (if safe to share), and steps to reproduce the issue.

Please do not include private text or personal information from forms in issue reports.

## License

This project is licensed under the [MIT License](./LICENSE).

---

**Input Assistant — making text entry more accessible, one character at a time.**
