# English Adventure — 我的英語小鎮

> Explore the world, one English sentence at a time.
> 每學會一句英文，就多探索一點世界。

🎮 **線上試玩：** https://vivi3172.github.io/EnglishAdventure/

一款 3D 紙雕立體書風格的英語生活冒險網頁遊戲。玩家搬進 English Town，開著小黃車、走進咖啡廳、超市、餐廳和科技公司，
在完成生活任務的過程中自然使用英文，而不是寫單字卡或做選擇題。

本專案延續「小黃車的台灣大冒險」的技術與美術做法（Three.js 程序化紙雕材質、立體書展開動畫、小黃車駕駛、鏡頭跟隨、
Web Audio 合成音效），但是完全獨立的新專案，不會影響原本的台灣大冒險。

## 快速開始

```bash
npm install
npm run dev          # 開發模式 http://localhost:5173
npm run build        # 產生 dist/（可直接放到 GitHub Pages）
npm run test:content # 檢查教材資料與答案判斷
```

- 不需要註冊、不需要任何 API 金鑰或付費服務，所有內容都在瀏覽器內執行。
- 進度只存在瀏覽器的 localStorage（`english-adventure-save-v1`）。

## 操作方式

| 動作 | 電腦 | 手機／平板 |
| --- | --- | --- |
| 走路／開車 | WASD 或方向鍵 | 左下角搖桿 |
| 上車／下車 | F 或右下 Drive | Drive 按鈕 |
| 進入建築 | 走到門口按 E 或 Enter 按鈕 | Enter 按鈕 |
| 旋轉／縮放視角 | 拖曳／滾輪 | 拖曳／雙指縮放 |
| 切換全景 | C 或 Follow/Overview | Follow 按鈕 |
| 認識單字 | 點擊物品、人物、對話中有底線的字 | 同左 |
| 對話前進 | Enter / 空白鍵 / Next | Next |

## 第一階段內容

**場景（5 個室內場景，共 18 項任務）**

| 場景 | 任務 |
| --- | --- |
| 🏠 My Home | Good Morning!（聽指令完成早晨準備）、Put Away the Groceries（介系詞＋收納）、My Day（現在式／進行式／過去式拼句與自由表達） |
| ☕ Morning Bean Café | Menu & Treats（讀菜單、付款）、Buy a Medium Iced Latte（多輪點餐、付款、取餐）、Barista Helper（聽顧客點餐做飲料）、Special Requests（燕麥奶、少冰、送錯飲料的禮貌處理） |
| 🛒 FreshMart | Prepare Breakfast for Tomorrow（購物清單、問店員、結帳）、Oliver's Request（聽數量拿商品）、Quantities & Prices（量詞、how much/many、特價閱讀） |
| 🍝 Sunny Table | Dinner（顧客：訂位、菜單、特殊需求、結帳）、Server for a Night（服務生：聽點餐、送到正確桌號）、Marco's Kitchen（廚師：照英文食譜做歐姆蛋） |
| 💻 Bytewood Tech | Daily Stand-up、Bug Report（閱讀錯誤訊息、重現步驟、寫 bug report）、Requirement Clarification、Code Review、Release Day（部署流程、回滾、寫工作郵件） |

**學習方式**：物品探索（單字卡含發音、例句、搭配詞）、多輪 NPC 對話（選擇／拼句／輸入／口說四種作答，接受多種合理說法）、
聽指令實際操作 3D 物品、跟讀、閱讀（菜單、行程、錯誤日誌、PR、郵件）、寫作（bug report、工作郵件）。
回答不只對錯：區分「意思是否清楚／文法／自然度／禮貌」，在任務結束後由 Buddy 統一整理建議，不在對話中打斷。

**學習系統**：間隔複習（SRS）、錯誤筆記、任務會優先安排不熟的單字、每日冒險（暖身→探索→任務→回顧，約 10/15/25 分鐘可選）、
英文冒險手帳（單字、片語、句型、情境、錯誤筆記、能力樹、成就）、三種中文輔助模式（輔助／引導／沉浸）。

**遊戲系統**：開場立體書動畫（可跳過）、建築第一次接近時展開、自動導航、居民散步與打招呼、NPC 記得你、
日夜與下雨（依真實時間，也可在設定中固定）、小屋裝飾商店、小黃車車庫、XP／金幣／收藏卡／印章／成就、
遊戲模式（故事、自由探索、職場、對話、複習、療癒）。

## 第二階段內容

**新場景（9 個，共 27 項新任務；全遊戲 14 個場景、45 項任務）**

| 場景 | 任務 |
| --- | --- |
| 🥐 Golden Crust Bakery | Fresh Bread（看麵包櫃點麵包）、Birthday Cake（訂蛋糕：口味、尺寸、寫字、取貨時間）、Bakery Helper（聽指令擺放，介系詞） |
| 👕 Thread & Co. | Rainy Day（買雨傘）、The Right Size（尺寸、試穿）、Exchange（換貨、收據，B1） |
| 📚 Maple Library | Library Card（辦借書證）、Find a Book（分類號找書）、Book Club（表達意見，B1） |
| 🌳 Willow Park | Picnic、Lost Dog（聽外觀描述找狗）、Weekend Plans（be going to／未來計畫） |
| 🚉 Town Station | Station Info（讀時刻表）、Train Ticket（買票、月台）、Platform Change（月台變更廣播，B1） |
| ✈️ Skyline Airport | Check-in、Security、Flight Delay（B1） |
| 🛂 Harbor City Arrivals | Immigration、Baggage Claim、Lost Bag（B1） |
| 🏨 Harbor Hotel | Check-in（Wi-Fi 密碼）、Room Problem（B1）、Check-out（B1） |
| 🗺️ Tourist Info | City Directions、Book a Tour（B1）、Postcard（寫明信片） |

**海外旅行**：完成小鎮 6 項任務並買到火車票後，可搭火車前往機場、搭飛機到 Harbor City。
旅途以紙雕旅程動畫呈現，在旅行地可用「出口」選單移動或搭車回小鎮；地圖新增「Travel World」區並顯示解鎖條件。

**動態生活事件**：13 種每日事件（下雨買傘、冰箱沒牛奶、朋友邀晚餐、火車即將出發、臨時會議、客戶回報 bug、
季節限定飲料、生日蛋糕、飯店冷氣壞了、走失的狗、遺失行李、圖書到期、新襯衫），每天一個，可換一個；完成事件有額外獎勵。

**時間、天氣與季節**：晴、陰、雨、雪（冬天下雪）；春天粉色樹、秋天橘紅樹葉、冬天霜白；天氣會帶入英文句子。
設定中可固定天氣與季節，或依真實日期自動變化。

**其他**：8 位新 NPC、旅行模式、7 個新成就、4 件小屋裝飾（懶骨頭、世界地圖、雪花球、望遠鏡）與 2 件車子裝飾（衝浪板、旅行貼紙）。

## 程式架構

```
src/
  main.js              場景、移動、鏡頭、室內進出、開場、HUD
  engine/              紙雕材質、立體書展開、音效、語音、存檔、UI 元件
  world/               小鎮、建築、小黃車、人物 SVG
  interiors/           14 個室內／戶外場景（娃娃屋剖面，可點擊物品）
  learn/               單字、片語句型、SRS、答案判斷、能力紀錄、練習元件
  missions/            任務腳本（每個場景 3～5 個）
  game/events.js       每日生活事件
  game/panels.js       手帳、每日冒險、地圖、設定、商店、任務總結
scripts/check-content.mjs  教材檢查
```

所有圖像、模型、音樂與音效都是程式即時產生的原創內容，沒有使用外部素材。

## 隱私

- 不需要帳號，不收集真實姓名；暱稱與進度只存在這台裝置的瀏覽器。
- 英文語音朗讀使用瀏覽器內建的語音合成。
- 只有在玩家按下 🎤 時才會使用瀏覽器內建的語音辨識；部分瀏覽器（例如 Chrome）會將語音送到瀏覽器廠商的伺服器處理。
  不支援語音辨識的瀏覽器會自動改用文字輸入或選擇。

## 已知限制

- 語音辨識結果只作為參考，不是發音評分。
- 沒有外部 AI 服務，對話是預先設計的多分支腳本；自由回答以關鍵意思與常見文法規則判斷。
  若之後要加入 AI 自由對話，需要額外的 API 服務與金鑰（會產生費用），並需要後端保管金鑰。
- 郵局目前只有外觀；Harbor City 以室內場景與旅程動畫呈現，還沒有可開車探索的 3D 城市。
- 遊戲內的程度與能力樹僅供學習參考，並非正式的 CEFR 認證。
