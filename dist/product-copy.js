import {productVersion} from './version.js';
export const productCopy={
  "zh": {
    "capture": "描述",
    "review": "核对",
    "settings": "设置",
    "title": "整理经过",
    "subtitle": "把家人知道的片段放在一起，保留原话、不同说法和未知。",
    "placeholder": "例如：昨晚妈妈没看到她吃药。她自己说，后来吃了。日期记不清也可以照实写。",
    "save": "保存描述",
    "ready": "查看并导出",
    "emptyReview": "先写下描述，或打开虚构示例，看看更正日期会怎样改变结果。",
    "startDemo": "看看完整示例",
    "help": "怎么用",
    "legacy": "查看原来的照护记录",
    "originals": "查看原文",
    "custom": "自定义兼容接口",
    "baseUrl": "API 地址",
    "baseHint": "填写 HTTPS Base URL（如以 /v1 结尾）或完整接口地址。",
    "format": "接口格式",
    "chat": "OpenAI 兼容 · Chat Completions",
    "responses": "OpenAI Responses",
    "direct": "从当前设备直接发送给你填写的服务商。网页需要服务商允许跨域访问；安卓包不受浏览器跨域限制。",
    "proxy": "经过此试用站转发到所选官方服务商。",
    "native": "从安卓设备直接发送到所选服务商，不经过试用站。",
    "keyHint": "密钥只保留在当前打开的页面，退出或刷新后清除，不写入备份。",
    "sendConsent": "同意把当前已保存的原文、来源称呼和记录时间发送到下方地址，并使用我的 API 额度。",
    "cors": "连接失败。请检查地址和网络；网页版还需要服务商允许跨域访问，可在安卓包中使用同一配置。",
    "delete": "删除描述",
    "deleteConfirm": "删除这条描述及依赖它的当前结果？完整历史仍留在备份里；彻底清除请到设置。",
    "print": "打印 / 保存 PDF",
    "copy": "复制交接文本",
    "copied": "已复制",
    "copyFailed": "无法复制，请使用导出。",
    "exit": "尚有未保存文字或正在整理。确定退出？",
    "connectionNeeded": "先连接模型，再整理新文字。也可以直接核对和导出原文。",
    "manual": "尚未调用模型，导出的是原始描述。",
    "pending": "有新增或更正的描述，当前分析不完整。请重新整理，或在交接中保留未分析标记。",
    "backupHelp": "卸载 APP、清除数据或换设备前，请先导出完整备份。网页版与安卓包的数据不会自动同步。",
    "about": productVersion,
    "local": "保存在这台设备",
    "goCapture": "回到描述",
    "connect": "连接模型",
    "cancelRequest": "停止等待",
    "cancelled": "已停止等待，原文保留；服务商可能仍会计费。",
    "guide": [
      [
        "1 · 随手写",
        "在“描述”里记下看到或听到的事情，可用手机键盘的语音输入。保存原话；不清楚的时间不用猜。"
      ],
      [
        "2 · 选择模型",
        "在“设置”填服务商、模型 ID 和 API 密钥。可以测试连接，也可以直接到“AI 整理”。测试会消耗少量 API 额度。"
      ],
      [
        "3 · 整理并核对",
        "到“AI 整理”核对发送内容并勾选同意，再点“开始 AI 整理”。进度和错误会留在页面；成功后打开“整理结果”。"
      ],
      [
        "4 · 更正再导出",
        "改正原文后，依赖旧原文的结果会撤回；再次整理并核对，然后导出交接文本或 PDF。完整历史用备份保存。"
      ]
    ]
  },
  "en": {
    "capture": "Accounts",
    "review": "Review",
    "settings": "Settings",
    "title": "Reconstruct the period",
    "subtitle": "Bring together what each person knows, keeping their words, differences and unknowns.",
    "placeholder": "For example: Mum did not see the medication taken last night. They said they took it later. Say when the date is unclear.",
    "save": "Save account",
    "ready": "Review and export",
    "emptyReview": "Add an account or try the fictional example to see how a date correction changes the result.",
    "startDemo": "Try the full example",
    "help": "How to use Care Notes",
    "legacy": "Open previous care records",
    "originals": "Read originals",
    "custom": "Custom compatible API",
    "baseUrl": "API address",
    "baseHint": "Enter an HTTPS base URL (such as one ending in /v1) or the full endpoint.",
    "format": "API format",
    "chat": "OpenAI compatible · Chat Completions",
    "responses": "OpenAI Responses",
    "direct": "Sent directly from this device to your provider. The website needs the provider to allow CORS; the Android app does not have that browser restriction.",
    "proxy": "Sent through this site to the selected official provider.",
    "native": "Sent directly from Android to the provider, without this site.",
    "keyHint": "The key stays in this open page only. Exiting or reloading clears it. Backups exclude it.",
    "sendConsent": "Send the current saved original accounts, source names and recording times to the address below using my API credit.",
    "cors": "Connection failed. Check the address and network. The website also needs provider CORS support; the Android app can use the same configuration.",
    "delete": "Delete account",
    "deleteConfirm": "Remove this account and its dependent current output? Full history stays in backups. Use Settings to clear it completely.",
    "print": "Print / save PDF",
    "copy": "Copy handoff text",
    "copied": "Copied",
    "copyFailed": "Could not copy. Use export instead.",
    "exit": "Text is unsaved or analysis is running. Leave anyway?",
    "connectionNeeded": "Connect a model to analyse new text. You can also review and export original accounts directly.",
    "manual": "No model has been called. The export contains original accounts.",
    "pending": "New or corrected accounts are not yet analysed. Analyse again or retain the pending markers in the handoff.",
    "backupHelp": "Export a full backup before uninstalling, clearing data or changing devices. Web and Android data do not sync automatically.",
    "about": productVersion,
    "local": "Saved on this device",
    "goCapture": "Back to accounts",
    "connect": "Connect a model",
    "cancelRequest": "Stop waiting",
    "cancelled": "Stopped waiting. Accounts are retained; the provider may still charge.",
    "guide": [
      [
        "1 · Write naturally",
        "In Accounts, write what you saw or heard. Your phone keyboard can transcribe speech. Save the original words; do not guess unclear dates."
      ],
      [
        "2 · Choose a model",
        "In Settings, enter your provider, model ID and API key. A connection test is optional and uses API credit."
      ],
      [
        "3 · Organize and review",
        "Open AI organize, review what will be sent, give consent, then start. Progress and errors stay visible. Successful output opens in Results."
      ],
      [
        "4 · Correct and export",
        "Editing a source withdraws output that depends on its old version. Analyse and review again, then export text or PDF. Use a full backup to retain history."
      ]
    ]
  },
  "es": {
    "capture": "Relatos",
    "review": "Revisar",
    "settings": "Ajustes",
    "title": "Reconstruir el período",
    "subtitle": "Reúne lo que sabe cada persona, conservando sus palabras, diferencias e incógnitas.",
    "placeholder": "Ejemplo: mamá no vio la toma de anoche. La persona dice que tomó el medicamento después. Indica si no sabes la fecha.",
    "save": "Guardar relato",
    "ready": "Revisar y exportar",
    "emptyReview": "Añade un relato o prueba el ejemplo ficticio para ver cómo una fecha corregida cambia el resultado.",
    "startDemo": "Probar el ejemplo completo",
    "help": "Cómo usar Care Notes",
    "legacy": "Abrir registros anteriores",
    "originals": "Leer originales",
    "custom": "API compatible personalizada",
    "baseUrl": "Dirección de la API",
    "baseHint": "Introduce una URL base HTTPS, por ejemplo terminada en /v1, o el endpoint completo.",
    "format": "Formato de API",
    "chat": "Compatible con OpenAI · Chat Completions",
    "responses": "OpenAI Responses",
    "direct": "Envío directo desde este dispositivo. La web necesita que el proveedor permita CORS; la app Android no tiene esa restricción del navegador.",
    "proxy": "Envío a través de este sitio al proveedor oficial seleccionado.",
    "native": "Envío directo de Android al proveedor, sin pasar por este sitio.",
    "keyHint": "La clave solo permanece en esta página abierta. Se borra al salir o recargar y no se incluye en copias.",
    "sendConsent": "Enviar los relatos originales guardados, nombres de fuentes y horas de registro a la dirección indicada con mi crédito API.",
    "cors": "No se pudo conectar. Comprueba dirección y red. La web también necesita CORS; puedes usar la misma configuración en Android.",
    "delete": "Eliminar relato",
    "deleteConfirm": "¿Retirar el relato y los resultados que dependen de él? El historial queda en las copias. Bórralo por completo en Ajustes.",
    "print": "Imprimir / guardar PDF",
    "copy": "Copiar texto de entrega",
    "copied": "Copiado",
    "copyFailed": "No se pudo copiar. Usa la exportación.",
    "exit": "Hay texto sin guardar o un análisis en curso. ¿Salir?",
    "connectionNeeded": "Conecta un modelo para analizar texto nuevo. También puedes revisar y exportar los originales.",
    "manual": "No se ha llamado a un modelo. Se exportan los relatos originales.",
    "pending": "Hay relatos nuevos o corregidos sin analizar. Analiza de nuevo o conserva sus marcas pendientes.",
    "backupHelp": "Exporta una copia completa antes de desinstalar, borrar datos o cambiar de dispositivo. Web y Android no se sincronizan automáticamente.",
    "about": productVersion,
    "local": "Guardado en este dispositivo",
    "goCapture": "Volver a relatos",
    "connect": "Conectar un modelo",
    "cancelRequest": "Dejar de esperar",
    "cancelled": "Se dejó de esperar. Los relatos siguen guardados; el proveedor podría cobrar.",
    "guide": [
      [
        "1 · Escribe con naturalidad",
        "En Relatos, anota lo que viste u oíste. Puedes dictar con el teclado del móvil. Conserva las palabras originales sin adivinar fechas."
      ],
      [
        "2 · Elige un modelo",
        "En Ajustes, introduce proveedor, modelo y clave API. La prueba de conexión es opcional y consume crédito."
      ],
      [
        "3 · Ordena y revisa",
        "Abre Organizar con IA, revisa el envío, autoriza e inicia. El progreso y los errores permanecen visibles. La salida se abre en Resultados."
      ],
      [
        "4 · Corrige y exporta",
        "Corregir una fuente retira resultados que dependen de la versión anterior. Analiza y revisa otra vez antes de exportar texto o PDF. Las copias completas conservan el historial."
      ]
    ]
  },
  "fr": {
    "capture": "Récits",
    "review": "Vérifier",
    "settings": "Réglages",
    "title": "Reconstituer la période",
    "subtitle": "Réunir ce que chacun sait, en conservant ses mots, les différences et les inconnues.",
    "placeholder": "Exemple : maman n’a pas vu la prise du soir. La personne dit avoir pris le médicament plus tard. Indiquez si la date est incertaine.",
    "save": "Enregistrer le récit",
    "ready": "Vérifier et exporter",
    "emptyReview": "Ajoutez un récit ou essayez l’exemple fictif pour voir l’effet d’une date corrigée.",
    "startDemo": "Essayer l’exemple complet",
    "help": "Utiliser Care Notes",
    "legacy": "Ouvrir les anciens dossiers",
    "originals": "Lire les originaux",
    "custom": "API compatible personnalisée",
    "baseUrl": "Adresse API",
    "baseHint": "Saisissez une URL HTTPS de base, par exemple terminée par /v1, ou l’adresse complète.",
    "format": "Format API",
    "chat": "Compatible OpenAI · Chat Completions",
    "responses": "OpenAI Responses",
    "direct": "Envoi direct depuis cet appareil. Le site nécessite l’autorisation CORS du fournisseur ; l’app Android n’a pas cette restriction du navigateur.",
    "proxy": "Envoi via ce site au fournisseur officiel choisi.",
    "native": "Envoi direct depuis Android au fournisseur, sans ce site.",
    "keyHint": "La clé reste dans cette page ouverte. Elle est effacée à la sortie ou au rechargement et exclue des sauvegardes.",
    "sendConsent": "Envoyer les récits originaux enregistrés, noms des sources et heures de saisie à l’adresse ci-dessous avec mon crédit API.",
    "cors": "Connexion impossible. Vérifiez l’adresse et le réseau. Le site nécessite aussi CORS ; les mêmes réglages fonctionnent dans l’app Android.",
    "delete": "Supprimer le récit",
    "deleteConfirm": "Retirer ce récit et les résultats qui en dépendent ? L’historique reste dans les sauvegardes. Effacement complet dans Réglages.",
    "print": "Imprimer / enregistrer en PDF",
    "copy": "Copier la transmission",
    "copied": "Copié",
    "copyFailed": "Copie impossible. Utilisez l’export.",
    "exit": "Texte non enregistré ou analyse en cours. Quitter ?",
    "connectionNeeded": "Connectez un modèle pour analyser un nouveau texte. Les originaux peuvent aussi être vérifiés et exportés directement.",
    "manual": "Aucun modèle appelé. L’export contient les récits originaux.",
    "pending": "Des récits nouveaux ou corrigés attendent une analyse. Relancez-la ou conservez ces mentions dans la transmission.",
    "backupHelp": "Sauvegardez avant de désinstaller, d’effacer les données ou de changer d’appareil. Web et Android ne se synchronisent pas automatiquement.",
    "about": productVersion,
    "local": "Enregistré sur cet appareil",
    "goCapture": "Retour aux récits",
    "connect": "Connecter un modèle",
    "cancelRequest": "Arrêter d’attendre",
    "cancelled": "Attente arrêtée. Les récits sont conservés ; le fournisseur peut encore facturer.",
    "guide": [
      [
        "1 · Écrire simplement",
        "Dans Récits, notez ce que vous avez vu ou entendu. La dictée du clavier est utilisable. Conservez les mots sans deviner les dates."
      ],
      [
        "2 · Choisir un modèle",
        "Dans Réglages, saisissez fournisseur, modèle et clé API. Le test de connexion est facultatif et utilise du crédit."
      ],
      [
        "3 · Organiser et vérifier",
        "Ouvrez Organiser avec IA, vérifiez l’envoi, consentez et lancez. Progression et erreurs restent visibles. La sortie s’ouvre dans Résultats."
      ],
      [
        "4 · Corriger et exporter",
        "Une correction retire les résultats dépendant de l’ancienne version. Analysez et vérifiez à nouveau, puis exportez en texte ou PDF. La sauvegarde complète conserve l’historique."
      ]
    ]
  },
  "ja": {
    "capture": "記述",
    "review": "確認",
    "settings": "設定",
    "title": "経過を整理",
    "subtitle": "家族が知っている断片を集め、原文、異なる話、不明な点を残します。",
    "placeholder": "例：母は昨夜の服薬を見ていない。本人は後で飲んだと言っている。日付が曖昧なら、そのまま書けます。",
    "save": "記述を保存",
    "ready": "確認して出力",
    "emptyReview": "記述を追加するか、架空の例で日付の訂正が結果にどう影響するか試してください。",
    "startDemo": "一連の例を試す",
    "help": "使い方",
    "legacy": "以前のケア記録を開く",
    "originals": "原文を見る",
    "custom": "互換APIを追加",
    "baseUrl": "APIアドレス",
    "baseHint": "HTTPSのベースURL（/v1など）または完全なエンドポイントを入力します。",
    "format": "API形式",
    "chat": "OpenAI互換 · Chat Completions",
    "responses": "OpenAI Responses",
    "direct": "この端末から指定サービスへ直接送信します。Web版はサービス側のCORS許可が必要です。Android版にはこのブラウザ制限がありません。",
    "proxy": "このサイトを経由して選択した公式サービスに送信します。",
    "native": "Android端末からサービスへ直接送信し、このサイトは経由しません。",
    "keyHint": "キーは開いているページ内のみ保持されます。終了・再読み込みで消去され、バックアップには含まれません。",
    "sendConsent": "保存済みの原文、情報源の呼称、記録日時を下の宛先へ送り、自分のAPI残高を使用することに同意します。",
    "cors": "接続できません。アドレスと通信を確認してください。Web版はCORS許可も必要です。同じ設定をAndroid版で使えます。",
    "delete": "記述を削除",
    "deleteConfirm": "記述とそれに依存する現在の結果を削除しますか？履歴はバックアップに残ります。完全消去は設定から行えます。",
    "print": "印刷 / PDF保存",
    "copy": "引き継ぎ文をコピー",
    "copied": "コピーしました",
    "copyFailed": "コピーできません。出力をご利用ください。",
    "exit": "未保存の文章または処理中の分析があります。終了しますか？",
    "connectionNeeded": "新しい文章の分析にはモデルを接続してください。原文だけでも確認・出力できます。",
    "manual": "モデルは未使用です。原文を出力します。",
    "pending": "未分析の追加・訂正があります。再分析するか、引き継ぎに未分析の表示を残してください。",
    "backupHelp": "アンインストール、データ消去、端末変更の前に完全バックアップを保存してください。Web版とAndroid版のデータは自動同期されません。",
    "about": productVersion,
    "local": "この端末に保存",
    "goCapture": "記述に戻る",
    "connect": "モデルを接続",
    "cancelRequest": "待機を中止",
    "cancelled": "待機を中止しました。原文は残りますが、サービス側で課金される場合があります。",
    "guide": [
      [
        "1 · そのまま書く",
        "「記述」に見聞きしたことを書きます。キーボードの音声入力も使えます。日付を推測せず、元の言葉を保存します。"
      ],
      [
        "2 · モデルを選ぶ",
        "設定でサービス、モデルID、APIキーを入力します。接続テストは任意で、API料金が発生します。"
      ],
      [
        "3 · 整理して確認",
        "AIで整理を開き、送信内容を確認して同意し、開始してください。進捗とエラーが表示され、成功すると整理結果が開きます。"
      ],
      [
        "4 · 訂正して出力",
        "原文を訂正すると旧版に依存する結果が取り消されます。再分析・確認後にテキストやPDFを出力します。完全バックアップで履歴を残せます。"
      ]
    ]
  },
  "ko": {
    "capture": "진술",
    "review": "검토",
    "settings": "설정",
    "title": "경과 정리",
    "subtitle": "가족이 아는 내용을 모으고 원문, 다른 설명, 모르는 점을 남깁니다.",
    "placeholder": "예: 어머니는 어젯밤 약 먹는 모습을 못 봤다. 본인은 나중에 먹었다고 한다. 날짜가 불확실하면 그대로 적으세요.",
    "save": "진술 저장",
    "ready": "검토 및 내보내기",
    "emptyReview": "진술을 추가하거나 가상 예시에서 날짜 정정이 결과에 미치는 영향을 확인하세요.",
    "startDemo": "전체 예시 체험",
    "help": "사용 방법",
    "legacy": "이전 돌봄 기록 열기",
    "originals": "원문 보기",
    "custom": "호환 API 직접 추가",
    "baseUrl": "API 주소",
    "baseHint": "HTTPS 기본 URL(/v1 등) 또는 전체 엔드포인트를 입력하세요.",
    "format": "API 형식",
    "chat": "OpenAI 호환 · Chat Completions",
    "responses": "OpenAI Responses",
    "direct": "현재 기기에서 지정한 서비스로 직접 보냅니다. 웹은 서비스의 CORS 허용이 필요하며 Android 앱은 이 브라우저 제한이 없습니다.",
    "proxy": "이 사이트를 통해 선택한 공식 서비스로 보냅니다.",
    "native": "Android 기기에서 서비스로 직접 보내며 이 사이트를 거치지 않습니다.",
    "keyHint": "키는 열린 페이지에만 보관됩니다. 종료하거나 새로고침하면 지워지며 백업에 포함되지 않습니다.",
    "sendConsent": "저장된 현재 원문, 출처 이름, 기록 시간을 아래 주소로 보내고 내 API 크레딧을 사용하는 데 동의합니다.",
    "cors": "연결할 수 없습니다. 주소와 네트워크를 확인하세요. 웹은 CORS 허용도 필요합니다. 같은 설정을 Android 앱에서 쓸 수 있습니다.",
    "delete": "진술 삭제",
    "deleteConfirm": "진술과 이에 의존하는 현재 결과를 삭제할까요? 전체 이력은 백업에 남습니다. 완전 삭제는 설정에서 하세요.",
    "print": "인쇄 / PDF 저장",
    "copy": "인계 문구 복사",
    "copied": "복사됨",
    "copyFailed": "복사할 수 없습니다. 내보내기를 이용하세요.",
    "exit": "저장하지 않은 글이나 진행 중인 분석이 있습니다. 종료할까요?",
    "connectionNeeded": "새 글을 분석하려면 모델을 연결하세요. 원문을 직접 검토하고 내보낼 수도 있습니다.",
    "manual": "모델을 호출하지 않았습니다. 원래 진술을 내보냅니다.",
    "pending": "아직 분석하지 않은 새 진술이나 정정이 있습니다. 다시 분석하거나 인계 문서에 미분석 표시를 남기세요.",
    "backupHelp": "앱 제거, 데이터 삭제, 기기 변경 전에 전체 백업을 내보내세요. 웹과 Android 데이터는 자동 동기화되지 않습니다.",
    "about": productVersion,
    "local": "이 기기에 저장됨",
    "goCapture": "진술로 돌아가기",
    "connect": "모델 연결",
    "cancelRequest": "대기 중지",
    "cancelled": "대기를 중지했습니다. 원문은 보존되지만 서비스에서 요금이 청구될 수 있습니다.",
    "guide": [
      [
        "1 · 편하게 적기",
        "진술에 보거나 들은 내용을 적으세요. 휴대폰 키보드 음성 입력을 쓸 수 있습니다. 날짜를 추측하지 말고 원래 말을 저장하세요."
      ],
      [
        "2 · 모델 선택",
        "설정에서 서비스, 모델 ID, API 키를 입력하세요. 연결 테스트는 선택 사항이며 API 비용이 발생합니다."
      ],
      [
        "3 · 정리하고 검토",
        "AI 정리에서 전송 내용을 확인하고 동의한 뒤 시작하세요. 진행 상황과 오류가 표시되며 성공하면 결과 화면이 열립니다."
      ],
      [
        "4 · 정정하고 내보내기",
        "원문 정정 시 이전 버전에 의존하는 결과가 철회됩니다. 재분석하고 검토한 뒤 텍스트나 PDF로 내보내세요. 전체 백업은 이력을 보존합니다."
      ]
    ]
  }
};
