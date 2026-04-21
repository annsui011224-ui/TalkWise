# TalkWise 心法卡片種子資料初始化腳本
from database import engine, SessionLocal, Base
from models import User, Card, DrawCounter
from passlib.context import CryptContext

# 22 張心法卡片資料（來源：成長對話心法資料庫.xlsx 第一分頁）
CARDS_DATA = [
    {
        "title": "夥伴而非審核者",
        "tag1_dimension": "發展個人", "tag1_element": "回饋對話",
        "tag2_dimension": "帶領團隊", "tag2_element": "團隊文化",
        "action_prompt": "從「審核者」轉變為「夥伴/教練」。提醒自己：今天我是來支持他，而非檢查他。",
        "self_eval_question": "我剛才是否有展現出支持的姿態，而非單向審核？",
    },
    {
        "title": "保持好奇",
        "tag1_dimension": "發展個人", "tag1_element": "理解支持",
        "tag2_dimension": "完成任務", "tag2_element": "回顧優化",
        "action_prompt": "在給評論前，先問：「我想了解你目前的思考過程是什麼？」保持真心好奇。",
        "self_eval_question": "我今天是否有忍住直接給答案，轉向好奇提問？",
    },
    {
        "title": "連結目標脈絡",
        "tag1_dimension": "完成任務", "tag1_element": "任務目標",
        "tag2_dimension": "發展個人", "tag2_element": "發展連結",
        "action_prompt": "談任務時，主動探索工作與成長的連結性，說明這件事對大目標的價值。",
        "self_eval_question": "我今天有清楚說明任務背後的目標、意義與價值嗎？",
    },
    {
        "title": "安全堡壘",
        "tag1_dimension": "帶領團隊", "tag1_element": "團隊文化",
        "tag2_dimension": "發展個人", "tag2_element": "理解支持",
        "action_prompt": "建立一個安全、專注於學習的空間。告訴同仁：在這裡談論失敗或困難是被鼓勵的。",
        "self_eval_question": "同仁今天感到可以安全、坦誠地提出不同意見嗎？",
    },
    {
        "title": "驅動成長",
        "tag1_dimension": "發展個人", "tag1_element": "發展連結",
        "tag2_dimension": "完成任務", "tag2_element": "回顧優化",
        "action_prompt": "從「幫同仁解決問題」轉向「提升同仁應對能力」。分享對他有幫助的經驗而非代勞。",
        "self_eval_question": "這次對話有幫助到同仁提升解決問題的能力嗎？",
    },
    {
        "title": "主動分享",
        "tag1_dimension": "發展個人", "tag1_element": "以身作則",
        "tag2_dimension": "帶領團隊", "tag2_element": "團隊文化",
        "action_prompt": "真誠分享自己的經驗或挫折，以開放的心態與同仁建立對等的對話。",
        "self_eval_question": "今天的對話中，雙方是否有真誠且對等的分享？",
    },
    {
        "title": "共創對話",
        "tag1_dimension": "帶領團隊", "tag1_element": "部門合作",
        "tag2_dimension": "完成任務", "tag2_element": "資源整合",
        "action_prompt": "把 1-1 視為相互成長的機會。邀請同仁一起腦力激盪，而非單向交辦任務。",
        "self_eval_question": "我們今天是否有針對挑戰「共創」出新的解法？",
    },
    {
        "title": "明確支持",
        "tag1_dimension": "發展個人", "tag1_element": "理解支持",
        "tag2_dimension": "完成任務", "tag2_element": "資源整合",
        "action_prompt": "詢問：「有什麼讓我睡不著的事情，是我可以幫忙處理或提供支持的？」",
        "self_eval_question": "我今天是否有給予同仁具體且感受得到的支持？",
    },
    {
        "title": "釐清優先順序",
        "tag1_dimension": "完成任務", "tag1_element": "進度衡量",
        "tag2_dimension": "帶領團隊", "tag2_element": "目標衡量",
        "action_prompt": "討論：考慮到目前工作量，現在應該優先做什麼？為什麼？確保共識一致。",
        "self_eval_question": "我們今天是否對任務的優先順序達成了共識？",
    },
    {
        "title": "職涯下一步",
        "tag1_dimension": "發展個人", "tag1_element": "發展連結",
        "tag2_dimension": "帶領團隊", "tag2_element": "組建團隊",
        "action_prompt": "聊聊：「你認為你有哪些優勢？這些優勢在未來（職涯下一步）有什麼幫助？」",
        "self_eval_question": "我有幫助同仁將目前的任務與他未來的發展做連結嗎？",
    },
    {
        "title": "展現脆弱：承認不完美",
        "tag1_dimension": "發展個人", "tag1_element": "以身作則",
        "tag2_dimension": "帶領團隊", "tag2_element": "團隊文化",
        "action_prompt": "承認自己不完美，主動分享過去的失敗經驗。告訴夥伴：「我不知道所有答案，但願意真心陪你面對。」",
        "self_eval_question": "我今天是否有展現真實、不完美的自己，而非維持主管架子？",
    },
    {
        "title": "傾聽優於判斷",
        "tag1_dimension": "發展個人", "tag1_element": "理解支持",
        "tag2_dimension": "發展個人", "tag2_element": "回饋對話",
        "action_prompt": "慢下來，反而更有力量。在心中建立「傾聽 > 判斷」的順位，先完整了解對方的價值觀。",
        "self_eval_question": "我剛才有先聽完並理解對方的邏輯，才給出回饋嗎？",
    },
    {
        "title": "能量探測提問",
        "tag1_dimension": "發展個人", "tag1_element": "理解支持",
        "tag2_dimension": "完成任務", "tag2_element": "風險管理",
        "action_prompt": "詢問：「最近哪件事讓你感到有能量？哪件事正在消耗你的能量？」關注行為背後的動力。",
        "self_eval_question": "我是否有察覺到同仁目前的情緒溫度與能量狀態？",
    },
    {
        "title": "延遲反應的同理",
        "tag1_dimension": "發展個人", "tag1_element": "理解支持",
        "tag2_dimension": "發展個人", "tag2_element": "回饋對話",
        "action_prompt": "先同理對方的處境，延遲給出建議或評價的反應時間。多聽、多問。",
        "self_eval_question": "我是否有忍住「即時糾正」的衝動，先給予情緒支持？",
    },
    {
        "title": "關注「為什麼」",
        "tag1_dimension": "完成任務", "tag1_element": "任務目標",
        "tag2_dimension": "發展個人", "tag2_element": "發展連結",
        "action_prompt": "關注「為什麼做」比「做什麼」更有效。詢問對方決策背後的假設與意圖。",
        "self_eval_question": "今天的對話是否讓我們對工作背後的意義達成共識？",
    },
    {
        "title": "情緒先導的對話",
        "tag1_dimension": "發展個人", "tag1_element": "理解支持",
        "tag2_dimension": "帶領團隊", "tag2_element": "團隊文化",
        "action_prompt": "從個人生活開啟對話以鬆動氣氛。照顧心情、感受能量，先處理心情，再處理事情。",
        "self_eval_question": "我們在進入正式議題前，是否有建立足夠的信任氛圍？",
    },
    {
        "title": "尷尬對話的勇氣",
        "tag1_dimension": "帶領團隊", "tag1_element": "團隊文化",
        "tag2_dimension": "發展個人", "tag2_element": "回饋對話",
        "action_prompt": "拿出面對尷尬對話的勇氣，保持透明溝通，直接且坦率地為對方出發。",
        "self_eval_question": "我今天是否有勇氣點出那些「房間裡的大象」或尷尬議題？",
    },
    {
        "title": "降低階級感",
        "tag1_dimension": "帶領團隊", "tag1_element": "團隊文化",
        "tag2_dimension": "發展個人", "tag2_element": "理解支持",
        "action_prompt": "在安全環境下降低音量，減少階級感。創造開放、自由流動的引導氛圍。",
        "self_eval_question": "今天的對話環境是否讓對方感到平等、安全且願意發言？",
    },
    {
        "title": "不落入解題模式",
        "tag1_dimension": "完成任務", "tag1_element": "回顧優化",
        "tag2_dimension": "發展個人", "tag2_element": "發展連結",
        "action_prompt": "多了解背後的意圖，不要直接給答案。用開放式問題陪著夥伴釐清思路。",
        "self_eval_question": "我是否有幫助同仁了解他自己，而不是直接幫他解決問題？",
    },
    {
        "title": "肯定並複述",
        "tag1_dimension": "發展個人", "tag1_element": "回饋對話",
        "tag2_dimension": "發展個人", "tag2_element": "理解支持",
        "action_prompt": "懂得欣賞對方的好，肯定對方的回答並重新複述一次，確保雙方在同一頻率。",
        "self_eval_question": "同仁是否有感受到他的觀點被我完整接收並認可？",
    },
    {
        "title": "放下任務壓力",
        "tag1_dimension": "帶領團隊", "tag1_element": "團隊文化",
        "tag2_dimension": "完成任務", "tag2_element": "資源整合",
        "action_prompt": "暫時放下其他任務壓力，做好深度對話的準備。談成長，不談解題。",
        "self_eval_question": "我在對話過程中是否全程專注，沒有被其他公事分心？",
    },
    {
        "title": "假設性引導",
        "tag1_dimension": "發展個人", "tag1_element": "回饋對話",
        "tag2_dimension": "完成任務", "tag2_element": "風險管理",
        "action_prompt": "以事件練習不同視角。詢問：「如果你可以調整某件事讓它更成功，那會是什麼？」",
        "self_eval_question": "我是否有引導同仁從不同的視角去重新審視問題？",
    },
]

# 預設測試帳號
DEMO_USERS = [
    {"username": "manager1", "password": "talkwise123", "role": "manager", "display_name": "王小明"},
    {"username": "manager2", "password": "talkwise123", "role": "manager", "display_name": "李美麗"},
    {"username": "hrbp1",    "password": "hrbp2024",    "role": "hrbp",    "display_name": "張 HRBP"},
]

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def init_db():
    """初始化資料庫：建立資料表並填入種子資料"""
    # 建立所有資料表
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # 若已有資料則跳過（冪等性）
        if db.query(Card).count() > 0:
            print("資料庫已有資料，跳過種子初始化。")
            return

        # 新增心法卡片
        for card_data in CARDS_DATA:
            card = Card(**card_data)
            db.add(card)

        # 新增測試帳號
        for u in DEMO_USERS:
            user = User(
                username=u["username"],
                password_hash=pwd_context.hash(u["password"]),
                role=u["role"],
                display_name=u["display_name"],
            )
            db.add(user)
            db.flush()
            counter = DrawCounter(user_id=user.id)
            db.add(counter)

        db.commit()
        print(f"種子資料初始化完成：{len(CARDS_DATA)} 張心法卡片，{len(DEMO_USERS)} 位測試使用者。")
    finally:
        db.close()


if __name__ == "__main__":
    init_db()
