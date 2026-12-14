# Family handoff cards · 家人交接卡

[Try the fictional reply](https://care-notes.lthihuong602.chatgpt.site/?mode=demo&case=exchange&lang=en) · [体验中文示例](https://care-notes.lthihuong602.chatgpt.site/?mode=demo&case=exchange&lang=zh)

At 20:55 one person heard a door open. At 21:00 someone else saw Mum in the living room. Did she go outside? Ask who was actually at the door. The reply can explain the sound and still leave Mum’s whereabouts unknown.

## 在两部手机上试一次

1. **提问人**在「描述」里保存一条原话。在「交接卡」中选「发出问题」，写一个对方不用看病历也能理解的问题，勾选相关描述，点「生成问题卡」。已有待核对问题也能直接生成卡片。
2. 检查问题有没有姓名、地址等隐私。点「连同入口一起复制」，把整条消息私下发给家人，也可以传 JSON 文件。问题卡只包含问题、随机编号和格式信息。不要发送设置里的完整工作区备份。
3. **家人**打开消息第一行的网页入口，或进入 2.0 的「交接卡 → 收到卡片」。粘贴整条消息，或选择文件。填写自己的称呼和原话，预览后把回复卡私下发回。只点链接看不到问题，网页地址里没有卡片内容。关闭页面前请先复制或保存回答。
4. **提问人**回到发卡时的设备和工作区，用「收到卡片」打开回信。核实发件人和内容，点「确认收录为新描述」，再点「打开问题与原话」逐条核对。记录时间是本机收录时间，事情发生的时间应写在回答里。
5. 若原话改过，旧回复不能收录。检查前后原话，必要时改写问题或重新生成卡片。撤下的记录不能用于发新卡。重新发卡会使旧编号失效，已经收录的回答仍会保留。

卡片是明文。拿到问题卡的人都能填写回复，软件无法验证是谁写的。只发给可信的人。关闭卡片只能停止当前工作区接收，无法撤回已经发出去的文字。示例数据与个人记录分开。换设备前请在设置导出完整备份，使用 2.0 恢复。

## Two phones, one question

1. **Asker** — Save an account. In **Cards → Ask**, write a self-contained question and select the relevant accounts. Choose **Prepare question card**. Existing questions also appear under **Your questions**.
2. **Share privately** — Inspect the question and file contents first. Copy the message with its generic web entry link, or save and send the JSON file. Never send a full workspace backup to answer a single question.
3. **Recipient** — Open the link or choose **Cards → Open a card** in 2.0. Paste the entire message or select the file. Enter a name or role and the exact reply. Preview, copy or save, then send the reply back privately. The link alone contains no card data. Unsaved drafts disappear on closing the page.
4. **Asker** — Return to the original workspace and open the reply under **Open a card**. Verify the person and compare their words with the linked accounts. Choose **Save reply as a new account**, then **Open question and accounts**. The timestamp records import time. Include the event time in the words if known.

The cards are **plain text**. Their contents may be exposed to clipboard history, file backups or messaging services. Anyone with a question card can write a reply. The app does not verify identity, delivery or truth. Closing a card stops acceptance in the current workspace. Copies already sent remain outside your control.

## Local data contract

The browser and Android share [one implementation](../dist/exchange.js). No model or new server endpoint handles cards. Loading the hosted interface still requires connectivity on first use. Once loaded, the card operations run locally. A later, separately approved AI request may include imported answers as ordinary accounts.

| Event | What the original workspace does |
| --- | --- |
| Issue | Keep the question ID, a random 128-bit code and the current version of each linked account locally. |
| Copy or save | Export only format, schema version, kind, code and question. Replies add the self-reported author and reply text. |
| Preview | Check the shape and size, exact question, matching code, source versions, capacity and prior use. Do not change records. |
| Confirm | Check again, save one new attributed source, link it to the question and consume the code in the same workspace write. Leave human review pending. |
| Correct or withdraw a linked account | Block old replies. A correction shows the earlier and current wording. A withdrawal prevents reissue for that source set. |
| Close or replace | Retire the old code. Previously captured answers stay in the clarification notebook. |
| Restore | Validate references and reconstruct state. Restoring an earlier backup also restores its earlier code state. Independent copies do not sync. |

One current code per question, one accepted reply per code in that workspace. Reissue to ask a second person. The maximum is 40 sources including withdrawn accounts, 80 questions and 48 KiB per card. Older backups without cards load normally. Avoid editing 2.0 backups in older apps because they discard card state.

Run `node --test tests/exchange.test.mjs` to exercise round trips, replay, stale sources, backup checks, cancellation, escaping and storage failure. Independent feedback is welcome. Please use fictional data in public reports.
