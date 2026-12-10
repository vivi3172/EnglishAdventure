// 片語（phrasal verbs / 常用語塊）與句型。每個都附上實際情境，而不只是中文翻譯。
const P = (id, en, zh, def, ex, exZh, scene, level = 'A1', extra = {}) => ({ id, en, zh, def, ex, exZh, scene, level, type: 'phrase', ...extra });
const S = (id, en, zh, def, examples, scene, level = 'A1', extra = {}) => ({ id, en, zh, def, examples, scene, level, type: 'pattern', ...extra });

export const PHRASES = Object.fromEntries([
  P('wake_up', 'wake up', '醒來', 'to stop sleeping', 'I wake up at seven every day.', '我每天七點醒來。', 'My Home'),
  P('get_up', 'get up', '起床', 'to get out of bed', 'I get up and open the curtains.', '我起床後打開窗簾。', 'My Home'),
  P('brush_teeth', 'brush your teeth', '刷牙', 'to clean your teeth with a toothbrush', 'Brush your teeth after breakfast.', '吃完早餐要刷牙。', 'My Home'),
  P('make_breakfast', 'make breakfast', '做早餐', 'to cook or prepare your morning meal', 'I am making breakfast right now.', '我現在正在做早餐。', 'My Home'),
  P('check_schedule', 'check your schedule', '查看行程', 'to look at your plans for the day', 'Let me check my schedule first.', '我先看一下我的行程。', 'My Home', 'A2'),
  P('leave_house', 'leave the house', '出門', 'to go out of your home', 'I leave the house at eight thirty.', '我八點半出門。', 'My Home', 'A2'),
  P('put_away', 'put away', '收好；放回原處', 'to put something in its usual place', 'Please put away the groceries.', '請把買回來的東西收好。', 'My Home', 'A2'),
  P('run_out_of', 'run out of', '用完；沒有了', 'to have no more of something', 'We ran out of milk.', '我們的牛奶喝完了。', 'My Home', 'B1'),
  P('look_for', 'look for', '尋找', 'to try to find something', 'I\'m looking for the milk.', '我在找牛奶。', 'Supermarket', 'A2'),
  P('find_out', 'find out', '查明；發現', 'to learn information you did not know', 'Let\'s find out why the page is slow.', '我們來查查看頁面為什麼很慢。', 'Tech Company', 'B1'),
  P('pick_up', 'pick up', '拿起；領取', 'to lift something, or to go and get something', 'You can pick up your drink at the counter.', '你可以在櫃台取餐。', 'Coffee Shop', 'A2'),
  P('check_out', 'check out', '結帳（超市）；退房（飯店）', 'to pay for things in a store, or to leave a hotel', 'Let\'s check out at register two.', '我們到二號收銀台結帳吧。', 'Supermarket', 'A2'),
  P('to_go', 'to go', '外帶', 'to take your food or drink out of the shop', 'Is that for here or to go?', '內用還是外帶？', 'Coffee Shop', 'A2'),
  P('for_here', 'for here', '內用', 'to eat or drink inside the shop', 'For here, please.', '內用，謝謝。', 'Coffee Shop', 'A2'),
  P('here_you_go', 'Here you go.', '給你；拿去吧', 'what you say when you give something to someone', 'Here you go. Five dollars.', '給你，五塊錢。', 'Coffee Shop'),
  P('thats_all', 'That\'s all.', '就這樣', 'nothing more, I am finished ordering', 'That\'s all, thank you.', '就這樣，謝謝。', 'Coffee Shop'),
  P('excuse_me', 'Excuse me.', '不好意思；打擾一下', 'a polite way to get someone\'s attention', 'Excuse me, where can I find the eggs?', '不好意思，請問蛋在哪裡？', 'Supermarket'),
  P('no_problem', 'No problem.', '沒問題；不客氣', 'it is OK, it is not difficult', 'No problem. I\'ll make a new one.', '沒問題，我幫你重做一杯。', 'Coffee Shop'),
  P('on_sale', 'on sale', '特價中', 'cheaper than the usual price', 'Bananas are on sale this week.', '香蕉這星期特價。', 'Supermarket', 'A2'),
  P('take_order', 'take your order', '幫你點餐', 'to write down what a customer wants', 'Are you ready? Can I take your order?', '準備好了嗎？我幫你點餐好嗎？', 'Restaurant', 'A2'),
  P('pour_in', 'pour in', '倒入', 'to put a liquid into a bowl or pan', 'Pour in the milk slowly.', '慢慢倒入牛奶。', 'Restaurant', 'A2'),
  P('work_on', 'work on', '進行；處理（某項工作）', 'to spend time doing or improving something', 'I\'m working on the search page today.', '我今天在做搜尋頁面。', 'Tech Company', 'A2'),
  P('fix_bug', 'fix a bug', '修 bug', 'to correct a mistake in a program', 'I fixed a bug in the payment page yesterday.', '我昨天修好了付款頁面的一個 bug。', 'Tech Company', 'B1'),
  P('figure_out', 'figure out', '想出；弄清楚', 'to understand something or find the answer after thinking', 'I can\'t figure out why the test fails.', '我搞不懂為什麼測試會失敗。', 'Tech Company', 'B1'),
  P('follow_up', 'follow up', '後續追蹤', 'to contact someone again to continue something', 'I\'ll follow up with the client tomorrow.', '我明天會跟客戶後續追蹤。', 'Tech Company', 'B1'),
  P('roll_back', 'roll back', '回滾（還原到上一版）', 'to go back to an older version of the software', 'We may need to roll back the changes.', '我們可能需要回滾這些變更。', 'Tech Company', 'B2'),
  P('log_in', 'log in', '登入', 'to enter your name and password to use a system', 'Users can\'t log in this morning.', '使用者今天早上無法登入。', 'Tech Company', 'A2', { alt: ['sign in'] }),
  P('waiting_for', 'wait for', '等待', 'to stay until someone or something comes', 'I\'m waiting for the API documentation.', '我在等 API 文件。', 'Tech Company', 'A2'),
  P('take_a_look', 'take a look', '看一下', 'to look at something, often to check it', 'Could you take a look at my pull request?', '可以幫我看一下我的 PR 嗎？', 'Tech Company', 'A2'),
].map((p) => [p.id, p]));

export const PATTERNS = Object.fromEntries([
  S('id_like', 'I\'d like ...', '我想要⋯（禮貌）', 'a polite way to ask for something', [['I\'d like an iced latte, please.', '我想要一杯冰拿鐵。'], ['I\'d like a table for one.', '我想要一個一人的位子。']], 'Coffee Shop'),
  S('can_i_have', 'Can I have ...?', '可以給我⋯嗎？', 'a friendly way to ask for something', [['Can I have a glass of water?', '可以給我一杯水嗎？'], ['Can I have the check, please?', '可以結帳嗎？']], 'Coffee Shop'),
  S('could_you', 'Could you ...?', '可以請你⋯嗎？', 'a polite way to ask someone to do something', [['Could you help me?', '可以幫我一下嗎？'], ['Could you explain the requirement in more detail?', '可以更詳細地說明需求嗎？']], 'Supermarket', 'A2'),
  S('where_find', 'Where can I find ...?', '請問⋯在哪裡？', 'ask where something is in a store or place', [['Where can I find the milk?', '請問牛奶在哪裡？'], ['Where can I find the bread?', '請問麵包在哪裡？']], 'Supermarket', 'A2'),
  S('looking_for', 'I\'m looking for ...', '我在找⋯', 'say what you are trying to find', [['I\'m looking for coffee beans.', '我在找咖啡豆。'], ['I\'m looking for my keys.', '我在找我的鑰匙。']], 'Supermarket', 'A2'),
  S('its_in', 'It\'s in/on/next to ...', '它在⋯（位置）', 'say where something is', [['It\'s in aisle three.', '在第三走道。'], ['It\'s on the top shelf.', '在最上層。'], ['It\'s next to the bread.', '在麵包旁邊。']], 'Supermarket'),
  S('how_much', 'How much is/are ...?', '⋯多少錢？', 'ask the price', [['How much is a large latte?', '大杯拿鐵多少錢？'], ['How much are the apples?', '蘋果多少錢？']], 'Coffee Shop'),
  S('thatll_be', 'That\'ll be ...', '總共是⋯（金額）', 'what a cashier says to tell you the total price', [['That\'ll be five dollars.', '總共五塊錢。']], 'Coffee Shop', 'A2'),
  S('present_simple', 'I usually ...', '我通常⋯（習慣：現在簡單式）', 'use the present simple for habits and routines', [['I usually drink coffee in the morning.', '我通常早上喝咖啡。'], ['I wake up at seven.', '我七點起床。']], 'My Home', 'A1', { grammar: true }),
  S('present_cont', 'I am ...ing', '我正在⋯（現在進行式）', 'use am/is/are + verb-ing for actions happening now', [['I am making breakfast.', '我正在做早餐。'], ['I\'m working on a new feature today.', '我今天在做一個新功能。']], 'My Home', 'A1', { grammar: true }),
  S('past_simple', 'Yesterday I ...ed', '昨天我⋯（過去式）', 'use the past simple for finished actions in the past', [['I went to bed late yesterday.', '我昨天很晚睡。'], ['I fixed a bug yesterday.', '我昨天修了一個 bug。']], 'My Home', 'A2', { grammar: true }),
  S('imperative', 'Verb + ... (instructions)', '祈使句（指令）', 'start with a verb to give instructions, like in a recipe', [['Cut the tomatoes.', '把番茄切一切。'], ['Turn left at the next corner.', '下個路口左轉。']], 'Restaurant', 'A1', { grammar: true }),
  S('would_you_like', 'Would you like ...?', '你想要⋯嗎？', 'a polite way to offer something', [['Would you like a receipt?', '需要收據嗎？'], ['Would you like some dessert?', '要來點甜點嗎？']], 'Restaurant', 'A2'),
  S('ill_have', 'I\'ll have ...', '我要點⋯', 'a natural way to order food', [['I\'ll have the tomato soup.', '我要番茄湯。']], 'Restaurant', 'A2'),
  S('is_there', 'Is there ... in it?', '這裡面有⋯嗎？', 'ask what is inside food or drinks', [['Is there sugar in it?', '裡面有加糖嗎？'], ['Are there onions in the salad?', '沙拉裡有洋蔥嗎？']], 'Coffee Shop', 'A2'),
  S('im_working_on', 'I\'m working on ...', '我正在處理⋯', 'tell your team what you are doing now', [['I\'m working on the login page.', '我正在處理登入頁面。']], 'Tech Company', 'A2'),
  S('could_you_explain', 'Could you explain ...?', '可以說明一下⋯嗎？', 'politely ask for more information', [['Could you explain the expected behavior?', '可以說明預期的行為嗎？']], 'Tech Company', 'B1'),
  S('confirm_understanding', 'Let me confirm my understanding: ...', '讓我確認一下我的理解：⋯', 'repeat the main points to check that you understood', [['Let me confirm my understanding: you need a CSV export button on the report page.', '讓我確認一下：您需要在報表頁加一個匯出 CSV 的按鈕。']], 'Tech Company', 'B2'),
  S('error_occurs_when', 'The error occurs when ...', '當⋯的時候會發生錯誤', 'describe the condition that causes a bug', [['The error occurs when the user clicks the Log in button.', '使用者點擊登入按鈕時會發生錯誤。']], 'Tech Company', 'B1'),
  S('could_we', 'Could we ...?', '我們是不是可以⋯？', 'a soft, polite way to suggest a change', [['Could we simplify this logic?', '我們能不能把這段邏輯簡化？']], 'Tech Company', 'B1'),
  S('we_should', 'We should ...', '我們應該⋯', 'give a clear suggestion', [['We should handle this exception.', '我們應該處理這個例外。']], 'Tech Company', 'B1'),
].map((p) => [p.id, p]));

export function item(id) {
  return PHRASES[id] || PATTERNS[id] || null;
}
