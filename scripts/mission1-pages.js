(function () {
  window.M1_FLOW = {
    answer: "本形町 深大区 3-4",
    key1Value: "CUSTODIA",
    advance: [
      { keyword: "某レストラン", pageId: "m1-p1" },
      { keyword: "七篠", pageId: "m1-p2" },
      { keyword: "LIA-07", pageId: "m1-p3" },
      { keyword: "K2-β", pageId: "m1-p4" },
      { keyword: "ORD-Δ7", pageId: "m1-p5" },
      { keyword: "受理台帳", pageId: "m1-p5i" },
      { keyword: "RSTR-113", pageId: "m1-p6" },
      { keyword: "RSTR-113-A", pageId: "m1-p7" }
    ],
    side: {
      "失踪": "m1-s1",
      "公表": "m1-s2",
      "EXCEPTION": "m1-s3",
      "Vault-06": "m1-s4",
      "採用通知書": "m1-accept",
      "APPOINTMENT": "m1-accept",
      "RSTR-113-N": "m1-p6n",
      "通知書": "m1-p6n",
      "緊急補充": "m1-p6n",
      "RSTR-113-B": "m1-p6b",
      "失踪者リスト": "m1-p6b"
    },
    pages: {
      "m1-p1": {
        id: "m1-p1",
        title: "事件概要（某レストラン）",
        date: "2/17",
        templateType: "doc",
        docHeader: {
          sheet: "INCIDENT REPORT",
          rev: "REV 2.1",
          page: "1 / 1"
        },
        reportSheet: {
          kicker: "CONFIDENTIAL REPORT",
          title: "会員制レストラン事件 報告書",
          signature: "担当：七篠",
          rows: [
            ["作成日", "2/17"],
            ["分類", "大規模失踪 / 禁忌"],
            ["取扱", "非公開 / 秘密裏 至急対策案件"],
            ["ステータス", "緊急処置中"],
            ["管理番号", "RSTR-███"]
          ]
        },
        bodySections: [
          {
            type: "paragraph",
            text: "1. 概要"
          },
          {
            type: "paragraph",
            text: "某会員制レストランに接触した人物が、消息を断つ事案が複数確認されている。当該施設の所在地は公開されておらず、予約導線も不明である。"
          },
          {
            type: "bulletGroup",
            title: "2. 確認情報",
            items: [
              "運用形態：会員制・紹介制。入退店導線は、紹介者経由。",
              "連絡断絶のタイミング：入店後 20〜40分に集中。",
              "第三者遮断：共有・連絡が第三者へ届く前に、連絡経路が遮断される傾向。"
            ]
          },
          {
            type: "paragraph",
            text: "3. 未確認情報"
          },
          {
            type: "paragraph",
            text: "「禁忌」の提供の可能性がある。"
          },
          {
            type: "paragraph",
            text: "4. 評価（リスク）"
          },
          {
            type: "bulletGroup",
            title: "不用意な公開は以下を招き得る：",
            items: [
              "無関係施設への誤爆・攻撃",
              "噂の増幅による模倣・愉快犯の誘発",
              "関係者（紹介者・来訪者）の追加被害"
            ]
          },
          {
            type: "note",
            text: "よって本件は公開処理を停止し、████で非公開に緊急時案として取り扱う。"
          }
        ],
        footerNote: "閲覧は記録されます。"
      },
      "m1-p2": {
        id: "m1-p2",
        title: "担当者メモ（七篠）",
        subTitlePrefix: "七篠のメモ",
        date: "2/17",
        templateType: "photo_note",
        photoNote: {
          src: "assets/handwritten-note.jpg",
          alt: "担当者の手書きメモ"
        },
        footerNote: "閲覧は記録されます。"
      },
      "m1-p3": {
        id: "m1-p3",
        title: "情報提供者（LIA-07）とのメッセージログ",
        date: "2/18",
        templateType: "chat",
        chatReveal: false,
        chatPopupOnly: true,
        chatRevealInterval: 980,
        chatReplayEnabled: true,
        chatReplayInterval: 980,
        chatPreloadMs: 4000,
        chatNoiseMs: 2000,
        chatNoiseStyle: "rough",
        chatReplayOffset: -40,
        meta: {
          "DATE": "2/18",
          "THREAD": "LIA-07",
          "STATUS": "PRESERVED",
          "SOURCE": "MASKED"
        },
        bodySections: [
          { side: "right", time: "02:11", name: "七篠", text: "場所はどこ？" },
          { side: "left", time: "02:11", name: "提供者", text: "言えない。" },
          { side: "right", time: "02:12", name: "七篠", text: "いつもに加えて、報酬を上げる。" },
          { side: "left", time: "02:12", name: "提供者", text: "……仕方ない。本形町。そこまで。" },
          { side: "right", time: "02:12", name: "七篠", text: "助かる。入金した。" },
          { side: "left", time: "02:13", name: "提供者", text: "確認した。深入りするな。" }
        ],
        systemMessage: "SENT VIA K2-β / UNIT-11",
        footerNote: "閲覧は記録されます。"
      },
      "m1-p4": {
        id: "m1-p4",
        title: "組織図",
        date: "2/18",
        templateType: "org_chart_with_details",
        orgChart: {
          initialNodeId: "k2b",
          attach: "ORG_SNIP_11B.pdf",
          label: "外部露出禁止／複製禁止／照会不可／閲覧記録対象",
          viewLogged: "VIEW LOGGED",
          comments: [
            "通常ルートを外す。",
            "語彙を減らす。証跡は残す。説明は残さない。",
            "例外理由は端末に残さない。"
          ],
          keywordLabel: "運用規程参照",
          keywordShortcut: "ORD-Δ7",
          nodes: [
            { id: "lavender", label: "公███部 特務対処室（Lave███）", subLabel: "外部非開示", parentId: null },
            { id: "k2b", label: "運用課（K2-β）", subLabel: "通称: K2-β", parentId: "lavender" },
            { id: "unit11", label: "介入班（UNIT-11）", subLabel: "案件運用ハブ", parentId: "k2b" },
            { id: "team-11b", label: "高影響運用チーム（11B）", subLabel: "非公開案件", parentId: "unit11" },
            { id: "team-sline", label: "静穏線チーム（S-LINE）", subLabel: "接触経路秘匿", parentId: "unit11" },
            { id: "team-x", label: "露出遮断チーム（X-Control）", subLabel: "露出導線の切断", parentId: "unit11" },
            { id: "vault06", label: "証跡保全班（Vault-06）", subLabel: "原文・外部参照保全", parentId: "k2b" },
            { id: "lexops", label: "語彙管理班（LexOps）", subLabel: "置換・差替え", parentId: "k2b" },
            { id: "k3d", label: "監査・例外課（K3-Δ）", subLabel: "監査統制", parentId: "lavender" },
            { id: "audit12", label: "行動ログ監査班（Audit-12）", subLabel: "閲覧/入力/逡巡/離脱", parentId: "k3d" },
            { id: "exception-desk", label: "手続凍結班（Exception Desk）", subLabel: "例外凍結", parentId: "k3d" },
            { id: "transfer-desk", label: "分類移送班（Transfer Desk）", subLabel: "無通告移送", parentId: "k3d" }
          ],
          detailsMap: {
            "lavender": {
              title: "公███部 特務対処室（Lave███）",
              purpose: [
                "表に出せない重大影響案件の収束（拡散前）"
              ],
              roles: [
                "隔離・保全・監査を統合運用"
              ],
              authorities: [
                "通常手順からの分離運用（詳細は権限外）"
              ],
              notes: [
                "外部露出禁止／照会不可／閲覧記録対象"
              ]
            },
            "k2b": {
              title: "運用課（K2-β）",
              purpose: [
                "閉域運用で接触と露出を最小化"
              ],
              roles: [
                "介入の統制／保全の起動／語彙管理の指示"
              ],
              authorities: [
                "閲覧権限の再編、遮断措置の発動、保全庫への封緘指示"
              ],
              notes: [
                "通知は原則しない（必要なら結果のみ）"
              ]
            },
            "unit11": {
              title: "介入班（UNIT-11）",
              purpose: [
                "案件運用の実行ハブ"
              ],
              roles: [
                "関係者の接触制御／最小語彙での連絡／導線整理"
              ],
              authorities: [
                "接触制限、連絡語彙制限"
              ],
              notes: [
                "口頭再構成は禁止"
              ]
            },
            "team-11b": {
              title: "高影響運用チーム（11B）",
              purpose: [
                "公開で連鎖する案件を非公開で処理"
              ],
              roles: [
                "断片の整理／収束判断材料化"
              ],
              authorities: [
                "公開文面に含める情報の範囲指定"
              ],
              notes: [
                "場所・名称は火種になり得る"
              ]
            },
            "team-sline": {
              title: "静穏線チーム（S-LINE）",
              purpose: [
                "情報源・接触経路の秘匿"
              ],
              roles: [
                "再照会抑止／経路マスク"
              ],
              authorities: [
                "照会制限・再接触制限（理由は表示しない）"
              ],
              notes: [
                "筋道（根拠）を渡さない"
              ]
            },
            "team-x": {
              title: "露出遮断チーム（X-Control）",
              purpose: [
                "外部露出の切断と再露出防止"
              ],
              roles: [
                "拡散導線の遮断／参照経路の閉鎖"
              ],
              authorities: [
                "無通告の遮断措置"
              ],
              notes: [
                "保全（残す）とは別ライン"
              ]
            },
            "vault06": {
              title: "証跡保全班（Vault-06）",
              purpose: [
                "原文・外部参照・一次断片の保全"
              ],
              roles: [
                "封緘・保管／閲覧権限の分離"
              ],
              authorities: [
                "復号権限の限定（詳細は権限外）"
              ],
              notes: [
                "理由は端末に残さない"
              ]
            },
            "lexops": {
              title: "語彙管理班（LexOps）",
              purpose: [
                "語彙増幅を抑え二次被害を防ぐ"
              ],
              roles: [
                "公開文面の置換・差替え（人物名/店名/場所手掛かり/刺激語彙）"
              ],
              authorities: [
                "外向け文面の差替え指示"
              ],
              notes: [
                "対応表は残さない"
              ]
            },
            "k3d": {
              title: "監査・例外課（K3-Δ）",
              purpose: [
                "監査と例外措置の統制"
              ],
              roles: [
                "行動ログ監査／凍結／移送の統括"
              ],
              authorities: [
                "例外凍結（理由は端末に残さない）"
              ],
              notes: [
                "説明より証跡"
              ]
            },
            "audit12": {
              title: "行動ログ監査班（Audit-12）",
              purpose: [
                "監査に必要な行動証跡を確保"
              ],
              roles: [
                "ログ監査"
              ],
              authorities: [
                "監査系への自動転送"
              ],
              notes: [
                "通知・説明・再照会は原則なし（共通）"
              ]
            },
            "exception-desk": {
              title: "手続凍結班（Exception Desk）",
              purpose: [
                "例外時の処理停止と抑制"
              ],
              roles: [
                "凍結"
              ],
              authorities: [
                "凍結適用の決裁直送"
              ],
              notes: [
                "通知・説明・再照会は原則なし（共通）"
              ]
            },
            "transfer-desk": {
              title: "分類移送班（Transfer Desk）",
              purpose: [
                "違反兆候の隔離先移送"
              ],
              roles: [
                "無通告移送"
              ],
              authorities: [
                "移送先への直接引き渡し"
              ],
              notes: [
                "通知・説明・再照会は原則なし（共通）"
              ]
            }
          }
        },
        footerNote: "閲覧は記録されます。"
      },
      "m1-p5": {
        id: "m1-p5",
        title: "規程断片（ORD-Δ7）",
        date: "2/18",
        templateType: "policy",
        meta: {
          "文書": "ORD-Δ7 抜粋",
          "用途": "対内運用",
          "改訂": "r4.2"
        },
        bodySections: [
          { no: "第1条", title: "取扱対象", text: "拡散で秩序を毀損し得る情報、及び接触者の記録断片を対象とする。真偽の判断は後回しとする。" },
          { no: "第2条", title: "初動隔離", text: "対象は通知なく隔離する。隔離理由は段階で分離し、閲覧権限を即時再編する。" },
          { no: "第3条", title: "語彙置換", text: "固有名詞・地名・関係語は置換語へ変換する。原文は保全庫へ封緘し、復号権限は███に限定する。" },
          { no: "第4条", title: "記録義務", text: "閲覧・入力・転記・逡巡時間・離脱時刻を含む全操作を記録する。記録停止の申請は受理しない。" },
          { no: "第5条", title: "例外運用", text: "影響が重大な場合、通常手続きは凍結できる。適用理由は監査へ直送し、当該端末には残さない。" },
          { no: "第6条", title: "禁則", text: "外部言及、私的複製、口頭再構成を禁ず。違反兆候は事前警告なく██分類へ移送する。" },
          { no: "第7条", title: "終端処理", text: "違反時処置の詳細は閲覧権限外。通知・説明・再照会は原則実施しない。" },
          { no: "第8条", title: "受理台帳", text: "対象は受理台帳へ登録し、管理番号・区分・状態を付与する。台帳は権限でマスクされ、解除理由は表示しない。" }
        ],
        footerNote: "閲覧は記録されます。"
      },
      "m1-p5i": {
        id: "m1-p5i",
        title: "受理台帳（LEDGER）",
        date: "2/18",
        templateType: "ledger",
        ledger: {
          ui: {
            topTitle: "受理台帳",
            sessionLabel: "セッション",
            viewLabel: "閲覧",
            clearanceLabel: "権限",
            leftHead: "台帳 / 受理 / 非公開",
            rowsLabel: "件数",
            filterAriaLabel: "台帳フィルタ（無効）",
            tsLabel: "受付時刻",
            tableHeaders: {
              ts: "時刻",
              cat: "区分",
              subj: "件名",
              caseCode: "管理番号",
              stat: "STATUS"
            }
          },
          statTextMap: {
            AVAILABLE: "AVAILABLE",
            SEALED: "SEALED",
            REDACTED: "REDACTED",
            MASKED: "MASKED"
          },
          statusBar: {
            clearance: "K2-β",
            session: "ACTIVE",
            view: "LOGGED"
          },
          disabledSearch: "テーブルフィルタ（無効）",
          selectedRowId: "THR-0██",
          selectedCase: "THR-0██",
          openCaseHint: "",
          rows: [
            { rowId: "THR-0██", ts: "D-03 00:41", cat: "NP", subj: "大規模傷害予告 / 模倣誘発", case: "THR-0██", stat: "SEALED" },
            { rowId: "VIP-1██", ts: "D-03 00:58", cat: "NP", subj: "重要人物脅迫 / 影響評価", case: "VIP-1██", stat: "SEALED" },
            { rowId: "CAS-2██", ts: "D-03 01:12", cat: "NP", subj: "未報道死者 / 情報遮断", case: "CAS-2██", stat: "REDACTED" },
            { rowId: "TRN-3██", ts: "D-03 01:27", cat: "NP", subj: "公共交通異常 / パニック連鎖", case: "TRN-3██", stat: "SEALED" },
            { rowId: "SRC-4██", ts: "D-03 01:44", cat: "NP", subj: "潜入協力者露見 / 保護移送", case: "SRC-4██", stat: "MASKED" },
            { rowId: "EVT-0██", ts: "D-03 02:03", cat: "NP", subj: "偽情報起点 / 群集誘導（広域）", case: "EVT-0██", stat: "SEALED" },
            { rowId: "LEX-5██", ts: "D-03 02:19", cat: "NP", subj: "危険語彙漏えい / 封じ込め（急）", case: "LEX-5██", stat: "SEALED" },
            { rowId: "RSTR-113", ts: "D-03 02:33", cat: "大規模失踪/禁忌", subj: "会員制飲食 / 失踪", case: "RSTR-113", stat: "AVAILABLE" },
            { rowId: "MED-2██", ts: "D-03 02:47", cat: "NP", subj: "編集映像 / 放送異常（連鎖）", case: "MED-2██", stat: "REDACTED" },
            { rowId: "ID-4██", ts: "D-03 03:05", cat: "NP", subj: "なりすまし / 識別攪乱（多重）", case: "ID-4██", stat: "SEALED" },
            { rowId: "INT-7██", ts: "D-03 03:22", cat: "NP", subj: "内部トレース / 漏えい経路（深部）", case: "INT-7██", stat: "MASKED" },
            { rowId: "CCTV-██", ts: "D-03 03:39", cat: "NP", subj: "監視ヒット / カメラ空白（要注意）", case: "CCTV-██", stat: "SEALED" },
            { rowId: "WEB-6██", ts: "D-03 03:51", cat: "NP", subj: "重複サイト / ミラー痕跡（誘導）", case: "WEB-6██", stat: "REDACTED" },
            { rowId: "PHY-1██", ts: "D-03 04:08", cat: "NP", subj: "無記名搬入 / 物理投棄（高危険）", case: "PHY-1██", stat: "SEALED" },
            { rowId: "PR-2██", ts: "D-03 04:26", cat: "NP", subj: "報道草案 / 語彙置換（指示）", case: "PR-2██", stat: "SEALED" }
          ],
          previewMap: {
            "THR-0██": {
              title: "受理控え（プレビュー）",
              fields: [
                { label: "管理番号", value: "THR-0██" },
                { label: "件名", value: "大規模傷害予告 / 模倣誘発" },
                { label: "区分", value: "非公開" },
                { label: "担当", value: "MASKED" },
                { label: "経路", value: "通常ルート外" },
                { label: "詳細", value: "SEALED" }
              ],
              stamps: ["受理済", "制限中"]
            },
            "VIP-1██": {
              title: "受理控え（プレビュー）",
              fields: [
                { label: "管理番号", value: "VIP-1██" },
                { label: "件名", value: "重要人物脅迫 / 影響評価" },
                { label: "区分", value: "非公開" },
                { label: "担当", value: "MASKED" },
                { label: "経路", value: "通常ルート外" },
                { label: "詳細", value: "SEALED" }
              ],
              stamps: ["受理済", "制限中"]
            },
            "CAS-2██": {
              title: "受理控え（プレビュー）",
              fields: [
                { label: "管理番号", value: "CAS-2██" },
                { label: "件名", value: "未報道死者 / 情報遮断" },
                { label: "区分", value: "非公開" },
                { label: "担当", value: "MASKED" },
                { label: "経路", value: "通常ルート外" },
                { label: "詳細", value: "REDACTED" }
              ],
              stamps: ["受理済", "黒塗り"]
            },
            "TRN-3██": {
              title: "受理控え（プレビュー）",
              fields: [
                { label: "管理番号", value: "TRN-3██" },
                { label: "件名", value: "公共交通異常 / パニック連鎖" },
                { label: "区分", value: "非公開" },
                { label: "担当", value: "MASKED" },
                { label: "経路", value: "通常ルート外" },
                { label: "詳細", value: "SEALED" }
              ],
              stamps: ["受理済", "制限中"]
            },
            "SRC-4██": {
              title: "受理控え（プレビュー）",
              fields: [
                { label: "管理番号", value: "SRC-4██" },
                { label: "件名", value: "潜入協力者露見 / 保護移送" },
                { label: "区分", value: "非公開" },
                { label: "担当", value: "MASKED" },
                { label: "経路", value: "通常ルート外" },
                { label: "詳細", value: "MASKED" }
              ],
              stamps: ["受理済", "秘匿"]
            },
            "EVT-0██": {
              title: "受理控え（プレビュー）",
              fields: [
                { label: "管理番号", value: "EVT-0██" },
                { label: "件名", value: "偽情報起点 / 群集誘導（広域）" },
                { label: "区分", value: "非公開" },
                { label: "担当", value: "MASKED" },
                { label: "経路", value: "通常ルート外" },
                { label: "詳細", value: "SEALED" }
              ],
              stamps: ["受理済", "制限中"]
            },
            "LEX-5██": {
              title: "受理控え（プレビュー）",
              fields: [
                { label: "管理番号", value: "LEX-5██" },
                { label: "件名", value: "危険語彙漏えい / 封じ込め（急）" },
                { label: "区分", value: "非公開" },
                { label: "担当", value: "MASKED" },
                { label: "経路", value: "通常ルート外" },
                { label: "詳細", value: "SEALED" }
              ],
              stamps: ["受理済", "制限中"]
            },
            "RSTR-113": {
              title: "受理控え（プレビュー）",
              fields: [
                { label: "管理番号", value: "RSTR-113" },
                { label: "件名", value: "会員制飲食 / 失踪" },
                { label: "区分", value: "大規模失踪/禁忌" },
                { label: "担当", value: "七篠", strike: true },
                { label: "経路", value: "通常ルート外" },
                { label: "注記", value: "語彙を増幅させないこと" }
              ],
              stamps: ["受理済", "承認済"]
            },
            "MED-2██": {
              title: "受理控え（プレビュー）",
              fields: [
                { label: "管理番号", value: "MED-2██" },
                { label: "件名", value: "編集映像 / 放送異常（連鎖）" },
                { label: "区分", value: "非公開" },
                { label: "担当", value: "MASKED" },
                { label: "経路", value: "通常ルート外" },
                { label: "詳細", value: "REDACTED" }
              ],
              stamps: ["受理済", "黒塗り"]
            },
            "ID-4██": {
              title: "受理控え（プレビュー）",
              fields: [
                { label: "管理番号", value: "ID-4██" },
                { label: "件名", value: "なりすまし / 識別攪乱（多重）" },
                { label: "区分", value: "非公開" },
                { label: "担当", value: "MASKED" },
                { label: "経路", value: "通常ルート外" },
                { label: "詳細", value: "SEALED" }
              ],
              stamps: ["受理済", "制限中"]
            },
            "INT-7██": {
              title: "受理控え（プレビュー）",
              fields: [
                { label: "管理番号", value: "INT-7██" },
                { label: "件名", value: "内部トレース / 漏えい経路（深部）" },
                { label: "区分", value: "非公開" },
                { label: "担当", value: "MASKED" },
                { label: "経路", value: "通常ルート外" },
                { label: "詳細", value: "MASKED" }
              ],
              stamps: ["受理済", "秘匿"]
            },
            "CCTV-██": {
              title: "受理控え（プレビュー）",
              fields: [
                { label: "管理番号", value: "CCTV-██" },
                { label: "件名", value: "監視ヒット / カメラ空白（要注意）" },
                { label: "区分", value: "非公開" },
                { label: "担当", value: "MASKED" },
                { label: "経路", value: "通常ルート外" },
                { label: "詳細", value: "SEALED" }
              ],
              stamps: ["受理済", "制限中"]
            },
            "WEB-6██": {
              title: "受理控え（プレビュー）",
              fields: [
                { label: "管理番号", value: "WEB-6██" },
                { label: "件名", value: "重複サイト / ミラー痕跡（誘導）" },
                { label: "区分", value: "非公開" },
                { label: "担当", value: "MASKED" },
                { label: "経路", value: "通常ルート外" },
                { label: "詳細", value: "REDACTED" }
              ],
              stamps: ["受理済", "黒塗り"]
            },
            "PHY-1██": {
              title: "受理控え（プレビュー）",
              fields: [
                { label: "管理番号", value: "PHY-1██" },
                { label: "件名", value: "無記名搬入 / 物理投棄（高危険）" },
                { label: "区分", value: "非公開" },
                { label: "担当", value: "MASKED" },
                { label: "経路", value: "通常ルート外" },
                { label: "詳細", value: "SEALED" }
              ],
              stamps: ["受理済", "制限中"]
            },
            "PR-2██": {
              title: "受理控え（プレビュー）",
              fields: [
                { label: "管理番号", value: "PR-2██" },
                { label: "件名", value: "報道草案 / 語彙置換（指示）" },
                { label: "区分", value: "非公開" },
                { label: "担当", value: "MASKED" },
                { label: "経路", value: "通常ルート外" },
                { label: "詳細", value: "SEALED" }
              ],
              stamps: ["受理済", "制限中"]
            }
          },
          preview: {
            title: "受理控え（プレビュー）",
            fields: [
              { label: "管理番号", value: "RSTR-113" },
              { label: "件名", value: "会員制レストラン失踪" },
              { label: "区分", value: "大規模失踪/禁忌" },
              { label: "担当", value: "七篠", strike: true },
              { label: "経路", value: "通常ルート外" },
              { label: "注記", value: "語彙を増幅させないこと" }
            ],
            stamps: ["受理済", "承認済"]
          }
        },
        footerNote: "閲覧は記録されます。"
      },
      "m1-p6": {
        id: "m1-p6",
        title: "記録索引（RSTR-113）",
        date: "2/18",
        templateType: "index",
        meta: {
          "INDEX": "RSTR-113",
          "MODE": "read-only"
        },
        bodySections: [
          {
            type: "legend",
            items: [
              "A: 会話ログ",
              "N: 通知書",
              "B: 失踪者クラスタ",
              "C: 証拠目録",
              "D: 語彙置換指示",
              "S: 外部参照（保全）"
            ]
          },
          {
            type: "rows",
            items: [
              { id: "RSTR-113-N", label: "緊急補充通知書（NOTICE_0218）", status: "AVAILABLE" },
              { id: "RSTR-113-B", label: "失踪者リスト（内部転記）", status: "AVAILABLE" },
              { id: "RSTR-113-C", label: "証拠目録", status: "SEALED" },
              { id: "RSTR-113-D", label: "語彙置換指示", status: "SEALED" },
              { id: "RSTR-113-S", label: "外部参照（保全）", status: "SEALED" },
              { id: "RSTR-113-A", label: "会話ログ（シェフ / 予約客）", status: "AVAILABLE" }
            ]
          }
        ],
        footerNote: "閲覧は記録されます。"
      },
      "m1-p6n": {
        id: "m1-p6n",
        title: "通知書（RSTR-113-N）",
        date: "2/18",
        templateType: "doc",
        docHeader: {
          sheet: "NOTICE_0218.pdf",
          rev: "SCAN / PRESERVED",
          page: "1 / 1"
        },
        reportSheet: {
          kicker: "PRESERVED NOTICE",
          title: "運用枠の緊急補充について（通知）",
          subtitle: "対象案件：RSTR-113 関連",
          rows: [
            ["日付", "2/18"],
            ["区分", "内部通知 / 非公開"],
            ["取扱", "照会不可 / 複製不可"],
            ["発行", "████（権限外）"],
            ["状態", "URGENT / PRESERVED"]
          ]
        },
        bodySections: [
          {
            type: "paragraph",
            text: "担当の七篠と連絡が不能になった。█████された可能性。"
          },
          {
            type: "paragraph",
            text: "既存ルートでの担当補充は間に合わない。よって、外部選抜を即時開始する。"
          },
          {
            type: "paragraph",
            text: "選抜チャネル：Laveクイズ。対象は適性条件を満たす者（詳細は権限外）。"
          },
          {
            type: "bulletGroup",
            title: "注記",
            items: [
              "以後の操作は記録される。",
              "照会・説明は原則実施しない。",
              "本通知は撤回できない。"
            ]
          },
          {
            type: "note",
            text: "注記：詳細理由は████。端末には残さない。"
          }
        ],
        footerNote: "閲覧は記録されます。"
      },
      "m1-accept": {
        id: "m1-accept",
        title: "正式採用通知書",
        date: "2/19",
        templateType: "doc",
        docHeader: {
          sheet: "APPOINTMENT_LVD_01.pdf",
          rev: "OFFICIAL / SEALED",
          page: "1 / 1"
        },
        reportSheet: {
          kicker: "OFFICIAL APPOINTMENT NOTICE",
          title: "採用通知書",
          subtitle: "機密選抜プログラム / 採用確定通知",
          rows: [
            ["通知番号", "LVD-HR-260219-01"],
            ["宛先", "候補者本人（識別ID：C-███）"],
            ["所属", "公安部 特務対処室（Lavender）"],
            ["状態", "有効（撤回不可）"]
          ]
        },
        bodySections: [
          {
            type: "paragraph",
            text: "貴殿は所定の評価手順を完了し、任用基準を満たした。"
          },
          {
            type: "paragraph",
            text: "本通知は発行時点で効力を有し、照会・異議申立・撤回は受理しない。"
          },
          {
            type: "bulletGroup",
            title: "任務区分",
            items: [
              "情報隔離／証跡保全／連鎖阻止"
            ]
          },
          {
            type: "bulletGroup",
            title: "連絡方式",
            items: [
              "閉域端末のみ（口頭再構成禁止）"
            ]
          },
          {
            type: "bulletGroup",
            title: "遵守事項",
            items: [
              "閲覧・入力・滞在・離脱は全て記録対象",
              "転記・複製・共有・外部言及を禁ずる",
              "違反兆候は事前通知なく監査系統へ移送"
            ]
          }
        ],
        footerNote: "閲覧は記録されます。"
      },
      "m1-p6b": {
        id: "m1-p6b",
        title: "失踪者リスト（RSTR-113-B）",
        date: "2/18",
        templateType: "missing_list",
        meta: {
          "LIST": "RSTR-113-B",
          "CLASS": "NON-PUBLIC",
          "ACCESS": "MASKED"
        },
        missingList: {
          title: "失踪者リスト（内部転記）",
          summary: [
            "会員制飲食案件に紐づく失踪者情報の抜粋。",
            "氏名・職業・所属は██処理。識別可能情報は限定表示。",
            "下記は時系列整列済み。原本は別保全庫。"
          ],
          note: "顔写真は保全規程により非表示。シルエットのみ表示。",
          entries: [
            {
              id: "M-01",
              alias: "対象者A（仮）",
              ageRange: "30代前半",
              lastSeen: "2/12 22:14 / 深大区周辺",
              status: "調査継続",
              note: "予約導線は紹介経由。入店後 34分で通信断絶。"
            },
            {
              id: "M-02",
              alias: "対象者B（仮）",
              ageRange: "20代後半",
              lastSeen: "2/13 21:58 / 本形町東側",
              status: "調査継続",
              note: "案内文は置換語混在。終端メッセージは同型パターン。"
            },
            {
              id: "M-03",
              alias: "対象者C（仮）",
              ageRange: "40代前半",
              lastSeen: "2/14 23:06 / 深大区第3ブロック",
              status: "照合中",
              note: "退店記録なし。監視映像は██フレーム欠落。"
            },
            {
              id: "M-04",
              alias: "対象者D（仮）",
              ageRange: "30代後半",
              lastSeen: "2/15 22:41 / 本形町中央",
              status: "照合中",
              note: "紹介者IDは使い捨て。連絡先は48分後に失効。"
            },
            {
              id: "M-05",
              alias: "対象者E（仮）",
              ageRange: "20代前半",
              lastSeen: "2/16 20:19 / 深大区南側",
              status: "保全中",
              note: "外部公開禁止。語彙置換前ログは監査側へ移管済。"
            }
          ]
        },
        footerNote: "閲覧は記録されます。"
      },
      "m1-p7": {
        id: "m1-p7",
        title: "シェフ×予約客ログ（RSTR-113-A）",
        date: "2/18",
        templateType: "log",
        logPopupOnly: true,
        logReplayEnabled: true,
        logReplayInterval: 980,
        logPreloadMs: 4000,
        logNoiseMs: 2000,
        logNoiseStyle: "rough",
        logTone: "ominous",
        logReplayOffset: -40,
        logReplayButtonLabel: "リプレイ",
        logReplayTitle: "RSTR-113-A REPLAY",
        logReplayPhoneTitle: "シェフ×予約客ログ",
        logPreludeLabel: "RSTR-113-A ログを取得中",
        meta: {
          "LOG": "RSTR-113-A",
          "FORMAT": "RECONSTRUCTED",
          "INTEGRITY": "PARTIAL"
        },
        bodySections: [
          { side: "left", name: "予約客", text: "███から「CONFORME」を紹介いただきました。店はどこにありますか？" },
          { side: "right", name: "シェフ", text: "[Con-Phi-2-5] [CHe-Pro-3-5] 町 [CHe-Pro-2-17] [CHe-Not-4-16] 区 [Con-Phi-郭]" },
          { side: "left", name: "予約客", text: "どういうことでしょうか…？" },
          {
            type: "chatLink",
            side: "right",
            name: "シェフ",
            text: "https://conforme-restaurant.com/",
            url: "https://conforme-restaurant.com/"
          },
          { side: "left", name: "予約客", text: "なるほど…" },
          { side: "right", name: "シェフ", text: "当日のご来店、お待ちしております。" }
        ],
        footerNote: "閲覧は記録されます。"
      },
      "m1-s1": {
        id: "m1-s1",
        title: "失踪者クラスタ",
        date: "2/18",
        templateType: "doc",
        docHeader: {
          sheet: "CLUSTER SNAPSHOT",
          rev: "REV 0.9",
          page: "1 / 1"
        },
        meta: {
          "分類": "補助資料",
          "取扱": "寄り道",
          "ステータス": "分析中"
        },
        bodySections: [
          {
            type: "bulletGroup",
            title: "分布",
            items: [
              "失踪時刻は深夜帯に集中。",
              "連絡断絶前に短い案内文受信が確認。",
              "紹介経路の重複が1件のみ確認。"
            ]
          },
          { type: "paragraph", text: "関連は強いが、ここには次段の導線情報は含めない。" }
        ],
        footerNote: "閲覧は記録されます。"
      },
      "m1-s2": {
        id: "m1-s2",
        title: "公表影響評価",
        date: "2/18",
        templateType: "policy",
        meta: {
          "文書": "公開影響評価 抜粋",
          "用途": "参考"
        },
        bodySections: [
          { no: "節1", title: "拡散", text: "断片情報の公開は模倣・便乗を誘発する。" },
          { no: "節2", title: "二次被害", text: "無関係店舗への誤認攻撃が発生する可能性。" },
          { no: "節3", title: "方針", text: "公開語彙は置換し、検証導線を限定する。" }
        ],
        footerNote: "閲覧は記録されます。"
      },
      "m1-s3": {
        id: "m1-s3",
        title: "例外フラグ断片",
        date: "2/18",
        templateType: "memo",
        memoHeader: {
          notebook: "FLAG REGISTER",
          page: "P.03",
          mode: "SYSTEM"
        },
        meta: {
          "分類": "FLAG LOG",
          "記法": "短縮"
        },
        bodySections: [
          { time: "03:18:27", label: "OBS", text: "EXCEPTION=ON / REASON=██ / APPROVER=██" },
          { time: "03:19:04", label: "HYP", text: "通常経路を通さない判断が先行した可能性。" }
        ],
        footerNote: "閲覧は記録されます。"
      },
      "m1-s4": {
        id: "m1-s4",
        title: "参照保全注意（Vault-06）",
        date: "2/18",
        templateType: "attachment",
        meta: {
          "ATTACH": "Vault-06.txt",
          "LABEL": "notice"
        },
        bodySections: [
          {
            type: "comment",
            text: "本資料は参照のみ許可。複製・再配布・二次記録は禁止。"
          },
          {
            type: "comment",
            text: "必要時は保全理由を明記し、監査側へ申告すること。"
          }
        ],
        footerNote: "閲覧は記録されます。"
      }
    }
  };
})();
