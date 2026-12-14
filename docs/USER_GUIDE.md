# Care Notes 2.0 使用说明 / User guide

[下载 Android APP](https://github.com/Neil-Moonvale/care-notes/releases/tag/v2.0.1) · [打开网页 Demo](https://care-notes.lthihuong602.chatgpt.site/?mode=demo&case=exchange&lang=zh)

## 2.0 新功能 · 家人交接卡

先保存描述，打开「交接卡」关联原话并提问。对方可以用浏览器打开「收到卡片」，粘贴消息，写下回复再发回。核实身份后，在原工作区确认收录，保留原话和回答。卡片是明文，请私下传递。

[试试模拟回信](https://care-notes.lthihuong602.chatgpt.site/?mode=demo&case=exchange&lang=zh) · [两部手机操作步骤 / Two-phone guide](HANDOFF_CARDS.md)

**Cards** lets you ask about saved accounts without sending the originals. Open the reply in the original workspace and check the sender before saving. Cards are plain text. Use a trusted private channel.

## 手机上怎么用

1. 在下载页展开 **Assets**，下载 **Care-Notes-2.0.1.apk**。Android 8.0 及以上；请保持 Android System WebView 更新。已有旧版时直接更新，使用同一签名。升级前在设置导出备份，避免卸载丢记录。
2. 打开后点“试试模拟回信”，对照家人原话。点“模拟更正原话”查看旧卡失效的原因。示例是虚构材料，不调用模型。
3. 切换“我的整理”，在“描述”里随手写下看到或听到的事情。可以使用手机键盘语音输入。点“保存并去 AI 整理”。
4. 初次使用 AI，在“设置”选择服务商并填写 **API 密钥**，点 **获取模型列表**，再下拉选择文字模型；列表不可用时可以手填模型 ID。自定义服务还需要 HTTPS API 地址及 Chat Completions / Responses 格式。连接测试可选，会使用少量 API 额度；不需要先通过固定照护案例才能开始整理。
5. 在“AI 整理”核对发送的原文和地址，勾选同意后点 **开始 AI 整理**。等待、失败原因均保留在本页；可以停止等待，没有自动付费重试。
6. 成功后自动打开“整理结果”。检查原话、事件时间、关联和待确认问题；每条都有原文入口。模型可能理解错误。
7. 原文有误时先更正，再重新整理。核对后点确认，导出文本、复制或打印为 PDF。完整 JSON 备份保留修改历史，可在设置恢复。

## API 调用失败时

- **密钥被拒绝 / provider_auth**：检查所选服务商与密钥是否对应，密钥是否有效。密钥不要发到 Issue 或聊天里。
- **模型或格式不支持 / provider_model**：检查服务商提供的模型 ID、API 地址与协议。自定义接口若不支持 JSON 参数，可在设置选择“兼容模式（提示词约束）”，然后手动重试。兼容模式同样检查引用和输出结构。
- **网络失败 / provider_network**：APP 检查设备网络和服务商地址。网页版的自定义服务还需要服务商允许 CORS；固定官方服务可通过此 Demo 的转发服务调用。
- **超时 / provider_timeout**：最长等待约两分钟。可减少一次发送的记录再重试；超时不代表服务商一定没有收费。
- **格式或证据检查失败**：结果没有写入，旧结果和原文保留。尝试更少的记录或其他模型；不能把连接测试成功视为理解能力通过认证。

基础记录和示例无需 API。真实 AI 使用服务商的 API 额度，不使用 ChatGPT Plus 对话额度。网页版的 API 密钥只保留在当前页面。安卓版可点击「加密保存在此设备」，重启后自动读取；使用「删除已保存密钥」可移除。密钥按接口地址隔离，不进入记录备份。网页和 APP 各自保存记录，不自动同步。

六种语言可在右上角切换；示例跟随语言，自己的原文保持原样。旧版记录从设置的“查看原来的照护记录”进入。

## English quick start

Download **Care-Notes-2.0.1.apk** under Assets, or open the web demo. Try the fictional example without an API key. Its analysis is prewritten; correction effects run locally.

In your own workspace, save accounts, configure a provider in Settings, open **AI organize**, review the destination and text, consent, and press **Start AI organization**. A connection test is optional. Success opens Results; errors stay visible and do not overwrite previous output. Custom endpoints support an explicit compatibility mode if JSON format parameters are rejected. All output still passes schema and evidence checks. No request retries automatically.

Correct originals and organize again before reviewing and exporting. Back up before uninstalling or clearing data. Updating the signed APK preserves the app identity; web and Android storage do not sync. Real provider calls need your own API credit. No clinical decisions, medication recommendations or automatic observations are provided.

## 网站、下载和离线使用

`chatgpt.site` 是此演示使用的 OpenAI Sites 托管域名，不是 Care Notes 必须依赖的模型接口。当前演示的大陆直连可达性未验证；更换域名本身不能保证改善访问。

APK 的页面、示例、记录和备份功能内置在安装包中，不需要访问演示网站。AI 请求通过安卓原生 HTTPS 直接连接你配置的服务商。是否能直连，取决于该服务商地址和你的网络。GitHub 下载可能受网络影响；下载可达性与安装后的运行可达性是两回事。网页与 APP 的本地记录不自动同步，请用备份导入。

DeepSeek 官方接口的交互整理采用非思考模式，避免额外思考耗尽有限的输出长度；仍由所选模型提取信息，仍检查原文引用。其他自定义服务不会自动收到 DeepSeek 专用参数。连接测试仅验证短请求，不能替代对当前材料的完整整理。


## 阅读经过报告 / Reading the report

进入「我的整理 → 整理结果」，先读「这几天发生了什么」。有时间范围的描述和日期不明的事情分别列出；不同说法、未知事实与待确认问题随后展示。每项可点回原文。没有观察到不等于没有发生。报告不会凭几条材料断定病情改善或恶化。

新生成的结果显示模型和生成时间；旧结果会说明时间未记录。失败的调用不会替换已有结果。已有提取结果可直接用新报告阅读，无须重复调用。核对后使用页面底部的导出、复制或打印按钮。

The report is composed locally from validated extraction, so viewing it does not make another model call. Known time ranges and undated accounts remain separate. Every item links to its source. Review before exporting; exports include the same report and original accounts.

## 1.0.6：先读报告，再核对依据

在「我的整理」保存原文后，进入「AI 整理」运行一次。「整理结果」顶部现在是 AI 撰写的短段落报告，每段下面的「展开原话依据」可以查看原文。底部列出最多三个值得确认的问题；提取细节仍可展开查看。文本/PDF 导出包含这份报告。

新增、删除或更正原文后，旧报告不再显示为当前报告，需要重新整理。旧版备份仍能恢复；旧提取数据不会冒充新报告。报告按生成时所选语言撰写，切换界面不会自动翻译已保存的报告。

「体验示例」是预写的虚构报告，不消耗 API 额度。真实调用的文字质量取决于模型；引用检查只能核对引用是否来自当前原文，不能证明模型的每个结论正确。请核对后使用。

## 1.1.0：观察覆盖

「整理结果」先读带来源的经过，再展开「核对依据」。条纹表示该时段没有可用的直接观察，不表示事情没有发生。「接下来最值得问」会列出影响哪些原始记录。候选经过并列表示尚不能确定。

可以在结果页底部「补充观察范围」选择一条原文，填写实际观察对象和时段。对象标识需与提取结果一致；不确定就暂不声明。该表单不会让“没看见”自动升级成“没发生”。点击「体验观察覆盖防火墙」可查看虚构的多来源案例，不消耗 API。

The final report now uses audited, attributed wording. Expand a claim to inspect evidence, conflicts, coverage and why the wording is limited. Stripes mean no direct observation, not that nothing happened. Observation declarations are not independently verified. Model drafts remain in backups but are not presented as verified conclusions.

## 1.3.0: clarification notebook / 待核对问题

Open Results → Clarification notebook. Save a suggested or manual question with its source accounts, record a named reply, and review it explicitly. Any source or coverage change requests another review. Export separately or with the handoff. See [the full guide](CLARIFICATION_REVIEW.md).

在“整理结果 → 待核对问题”保存问题与相关原话，记录回答者和原话，再人工核对。资料变化后会重新待查。完整备份保留问题，普通交接导出也包含问题和回答。网页版/源码为 2.0.1；签名安卓包同步为 2.0.1，可用原签名覆盖更新。
