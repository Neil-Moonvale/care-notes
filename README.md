# Care Notes · 照护手记

**Ask a family member what they saw without sharing the entire care history.** Care Notes keeps each person’s original words, revisions and unanswered questions together on one phone.

[Try a reply in your browser](https://care-notes.lthihuong602.chatgpt.site/?mode=demo&case=exchange&lang=en) · [中文演示](https://care-notes.lthihuong602.chatgpt.site/?mode=demo&case=exchange&lang=zh) · [Android 2.0.1 APK / 安卓下载](https://github.com/Neil-Moonvale/care-notes/releases/download/v2.0.1/Care-Notes-2.0.1.apk) · [Release notes and web ZIP](https://github.com/Neil-Moonvale/care-notes/releases/tag/v2.0.1) · [中文说明](docs/README.zh-CN.md)

## 2.0 · Family handoff cards

One person hears a door open at 20:55. Another sees Mum in the living room at 21:00. A relative replies, “I opened the door to collect a parcel.” That explains the sound. Whether Mum went out is still unknown.

1. **Ask** about one or more accounts. A plain-text card contains your question and a random code. Original records stay on your device.
2. **Reply** from a browser or the Android app, even with an empty workspace. Copy the message or exchange JSON files. No sign-in or model key is needed.
3. **Check** the sender and wording. If a linked account changed, compare the versions and ask again. Accepting a reply adds an independent source for human review. A second import of that card is blocked.

Try **Simulate a correction** in the [fictional walkthrough](https://care-notes.lthihuong602.chatgpt.site/?mode=demo&case=exchange&lang=en). The old reply immediately stops being eligible, even if you already previewed it. Cards are unencrypted and do not authenticate senders. Share privately.

[Card guide and data contract](docs/HANDOFF_CARDS.md) · [Release notes](docs/releases/2.0.1.md) · [User guide](docs/USER_GUIDE.md) · [Android](docs/ANDROID.md) · [Model setup](docs/MOBILE_AI.md) · [Project status](docs/PROJECT_STATE.md) · [Contributing](CONTRIBUTING.md)

## How it handles uncertainty

Care Notes is for families whose care recipient cannot reliably keep a diary. Different people remember different pieces; dates can be unclear and an unobserved event is not necessarily an event that did not happen.

The [clarification notebook](docs/CLARIFICATION_REVIEW.md) links questions to exact source versions. [Handoff checkpoints](docs/HANDOFF_CHANGES.md) let you compare additions, corrections and withdrawals. The coverage check asks whether an event could have been observed. A deterministic layer checks observation capabilities, gaps, source clocks and reporting cadence before allowing absence-related wording. Results show attributed accounts first, then an inspectable coverage map, opposing evidence, alternative timelines and targeted questions. The model cannot grant itself observation coverage.

[Try the fictional coverage case](https://care-notes.lthihuong602.chatgpt.site/?mode=demo&case=coverage) · [Architecture and limits](docs/EVIDENCE_COVERAGE_FIREWALL.md)

The report limits claims to what the supplied accounts and coverage support. “No medication event was observed” stays unknown. It does not become a missed-dose assertion. A reviewed explicit negation needs stricter, source-bounded observation support. No API key is needed for the authored demo.

Android and web share this evidence layer. Handoff cards, clarification and coverage screens have English and Simplified Chinese text, with English fallback for the other four interface languages. Existing accounts and source histories remain compatible.
Model connections use your own API credit. Automated checks cover transport, consent, output validation, source corrections, restoration and UI controller transitions. Live-provider accuracy and broad real-device compatibility are not certified; review every result before using it for a handoff.

## Optional AI organization

1. **Accounts / 描述:** write or dictate through your phone keyboard, then save the original description.
2. **AI organize / AI 整理:** review the saved text and destination, give consent, then press **Start AI organization / 开始 AI 整理**. A connection test is optional. Progress and errors stay on screen.
3. **Results / 整理结果:** inspect attributed claims, uncertain times, proposed relations and useful clarification questions. Open each claim's original words.
4. Correct an original account. Output depending on that old version is withdrawn. Analyse and review again before exporting a handoff.
5. **Settings / 设置:** configure your model, read the in-app guide, back up or restore your workspace. Previous care records remain accessible here.

The fictional example works without a model or API key. Its annotations are authored; the correction effects are computed locally. This is distinct from model analysis of new text. Original accounts can also be reviewed and exported without AI.

## What the application does

- Supports manual question and reply exchange across devices without sending a workspace backup.
- Preserves immutable source versions, attribution, exact quotations and declared cross-source dependencies.
- Keeps non-observation and uncertainty separate from an asserted absence.
- Proposes event identity, incompatibility, report lineage and order for human review.
- Rejects invalid source references, known temporal incompatibilities and stale responses to edited accounts.
- Supports device-local storage, validated full-history backup/restore, text handoffs, clipboard and printing/PDF.
- Includes Simplified Chinese, English, Spanish, French, Japanese and Korean controls, original examples and in-app instructions; new coverage features fall back to English outside Chinese/English. Personal text stays in its original language.
- Includes an Android project bundling the same UI and evidence core, with native HTTPS model requests and system file pickers. The app does not need a Care Notes account or a running desktop computer.

These checks do not establish semantic correctness. A model can omit evidence or undeclared dependencies, choose an unsupported subject, or misunderstand a date while producing a structurally valid response. Human review remains necessary. See [the evidence core and its limits](docs/RECONSTRUCTION.md).

## Bring your own model

OpenAI Responses, DeepSeek Chat Completions and a **custom OpenAI-compatible HTTPS endpoint** are supported. Enter a provider API key, fetch its model list and select a text model. Manual model IDs remain available when discovery is unsupported. Protocol compatibility does not establish model quality.

- Custom interfaces offer standard JSON or an explicit compatibility mode that omits JSON format parameters. Both modes validate quotations and output; neither retries automatically.
- On Android, requests go directly to the selected provider.
- On a server-backed web deployment, the two fixed official providers can use the same-origin relay.
- A custom web provider is called directly from the browser and must allow CORS. Custom destinations are never passed through the hosted relay.
- Web keys remain in the open page and transient request. Android supports explicit encrypted, endpoint-scoped device storage; keys never enter record backups. No shared maintainer key is provided. Provider charges and policies apply. There are no automatic paid retries.

See [configuration and data flow](docs/MOBILE_AI.md).

## Run and build

Node.js 22 or later:

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm start
```

Open the local address printed by the server. The server binds to loopback for local development. `npm run build` produces a Workers-compatible server with embedded public assets. For static hosting, serve `dist/` over HTTP(S); custom/direct model calls require provider CORS support. Offline shell caching requires HTTPS or localhost.

Android requires JDK 17, Gradle 8.9 and Android SDK 35:

```sh
npm run android:prepare
cd android
gradle assembleRelease
```

The CI workflow builds an **unsigned** release artifact. Distribution APKs must be signed by the maintainer; signing keys are never committed. [Android build and installation details](docs/ANDROID.md).

## Validation and scope

The automated suite covers evidence correction, backup validation, both provider formats, custom URL guards, failure behavior and offline asset coverage. CI runs it and builds the Worker. Android CI compiles the native package. These are engineering checks, not live model benchmarks or clinical evidence.

Not implemented: automatic sensor collection, cross-device synchronization, personal clinical baselines, diagnosis, medication recommendations or admission decisions. Further Android device coverage and independent native-language review are still needed.

MIT licensed. Issues describing reproducible problems, translation corrections and independent evaluation cases are welcome.
