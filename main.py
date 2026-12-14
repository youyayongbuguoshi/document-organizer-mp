"""可选后端：规则接口 + OpenAI 兼容大模型接口 + 本地知识库 RAG。

启动：
    python main.py
    python main.py demo

环境变量（不要写入代码或提交到仓库）：
    OPENAI_API_KEY=新的密钥
    OPENAI_MODEL=deepseek-chat
    OPENAI_BASE_URL=https://api.deepseek.com

安全要求：
    API Key 只存在于后端环境变量中，禁止写入小程序前端。
"""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request
from datetime import date
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

DISPUTES = {
    "labor": {
        "name": "劳动争议",
        "desc": "工资拖欠 / 违法解除 / 加班费",
        "authority": "劳动监察大队或劳动人事争议仲裁委员会",
        "questions": [
            "事情大约发生在什么时候？",
            "涉及的金额大约是多少？",
            "对方是谁？公司全称或个人姓名？",
            "是否签了劳动合同或有书面约定？",
            "你希望达到什么结果？",
        ],
        "evidence": [
            "劳动合同 / 入职Offer / 工牌",
            "工资条、银行流水或微信转账记录",
            "考勤记录、排班表、加班审批",
            "解除通知、辞退聊天记录",
            "社保与公积金缴纳记录",
        ],
    },
    "loan": {
        "name": "民间借贷",
        "desc": "借条 / 转账 / 催收",
        "authority": "有管辖权的人民法院",
        "questions": [
            "借款发生在什么时候？约定何时归还？",
            "借款本金和约定利息各是多少？",
            "借款人姓名、身份证号或联系方式是否知道？",
            "有没有借条、借款合同或聊天确认记录？",
            "你希望对方承担什么责任？",
        ],
        "evidence": [
            "借条 / 借款合同原件照片",
            "银行转账凭证、微信或支付宝转账记录",
            "聊天记录中关于借款和还款承诺的内容",
            "催收记录",
            "对方身份信息",
        ],
    },
    "consumer": {
        "name": "消费维权",
        "desc": "退款 / 赔偿 / 虚假宣传",
        "authority": "12315平台或市场监督管理部门",
        "questions": [
            "购买或发现问题的时间是？",
            "商品或服务的金额是多少？",
            "商家名称、店铺链接或订单号是什么？",
            "商家承诺过什么？有无聊天或页面截图？",
            "你希望商家怎么处理？",
        ],
        "evidence": [
            "订单截图、发票、收据",
            "商品问题照片或视频",
            "商品页面宣传截图",
            "与商家的沟通记录",
            "物流签收记录",
        ],
    },
}

SYSTEM_PROMPT = """你是“智能法律维权辅助工具”的后端助手。

身份限制：
1. 你不是律师，不提供律师服务，不冒充律师。
2. 你只能做信息整理、证据清单、文书草稿和一般流程辅助。
3. 你不能替代用户作出法律判断。

硬性规则：
1. 绝不承诺胜诉、包赢、一定退款、一定立案或任何确定性结果。
2. 绝不编造法条、案号、判例、法院观点或事实。
3. 绝不给出“必然”“一定”“肯定胜诉”等确定性法律结论。
4. 如资料不足，明确说需要补充哪些事实或证据。
5. 如涉及重大财产、人身关系、复杂合同、临近时效届满或疑似犯罪，建议咨询执业律师。
6. 只能把用户提供的信息和下方参考资料作为事实来源。
7. 输出简洁中文，适合小程序屏幕阅读。
8. 输出不要包含 Markdown 表格。
9. 文书写草稿时，保留需要用户填写的空白处，并提醒核对事实。

任务模式：
- guide：根据用户已回答的信息，问下一个最关键的问题；一次只问一个问题；不要重复已经回答过的问题。
- advice：给出证据缺口、风险提示和维权路径建议，但不得承诺结果。
- document：生成中文文书草稿，只输出文书正文，不要解释过程。
"""

KNOWLEDGE_PATH = Path(__file__).with_name("legal_knowledge.json")


def get_cfg(key: str) -> dict:
    return DISPUTES.get(key, DISPUTES["labor"])


def load_knowledge() -> list[dict]:
    try:
        with KNOWLEDGE_PATH.open("r", encoding="utf-8") as fh:
            data = json.load(fh)
        return data.get("docs", [])
    except Exception:
        return []


LEGAL_DOCS = load_knowledge()


def retrieve_knowledge(text: str, top_k: int = 3) -> list[dict]:
    query = str(text or "")
    scored = []
    for doc in LEGAL_DOCS:
        score = 0
        for kw in doc.get("keywords", []):
            if kw and kw in query:
                score += 3
        if doc.get("title", "") and doc["title"] in query:
            score += 2
        if score:
            scored.append((score, doc))
    scored.sort(key=lambda x: x[0], reverse=True)
    return [doc for _, doc in scored[:top_k]]


def build_rag_context(text: str) -> tuple[str, list[str]]:
    docs = retrieve_knowledge(text)
    if not docs:
        return "（未检索到直接相关资料，请仅基于用户事实谨慎回答。）", []
    context = "\n\n".join(
        f"[{i}] {doc.get('title', '')}\n{doc.get('content', '')}"
        for i, doc in enumerate(docs, 1)
    )
    sources = [doc.get("title", "参考资料") for doc in docs]
    return context, sources


def model_config() -> tuple[str, str, str]:
    api_key = os.environ.get("OPENAI_API_KEY", "").strip()
    model = os.environ.get("OPENAI_MODEL", "deepseek-chat").strip()
    default_base = "https://api.deepseek.com" if model.startswith("deepseek") else "https://api.openai.com/v1"
    base_url = os.environ.get("OPENAI_BASE_URL", default_base).strip().rstrip("/")
    return api_key, model, base_url


def call_llm(messages: list[dict], max_tokens: int = 700) -> str:
    api_key, model, base_url = model_config()
    if not api_key:
        raise RuntimeError("未配置 OPENAI_API_KEY")

    payload = {
        "model": model,
        "messages": messages,
        "temperature": 0.2,
        "max_tokens": max_tokens,
        "stream": False,
    }
    req = urllib.request.Request(
        base_url + "/chat/completions",
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={
            "Authorization": "Bearer " + api_key,
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=40) as resp:
            result = json.loads(resp.read().decode("utf-8"))
        return result["choices"][0]["message"]["content"].strip()
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="ignore")[:500]
        raise RuntimeError(f"模型接口 HTTP {exc.code}: {body}")
    except Exception as exc:
        raise RuntimeError("模型接口调用失败: " + str(exc))


def build_chat_messages(payload: dict, mode: str) -> tuple[list[dict], list[str]]:
    type_key = payload.get("type", "labor")
    cfg = get_cfg(type_key)
    answers = payload.get("answers", {}) or {}
    messages = payload.get("messages", []) or []
    checklist = payload.get("checklist", []) or []
    user_input = payload.get("input", "") or ""

    evidence_text = "\n".join(
        f"- {item.get('name', '')}：{'已准备' if item.get('checked') else '待准备'}"
        for item in checklist
        if isinstance(item, dict)
    ) or "（暂无证据清单信息）"

    recent_messages = "\n".join(
        f"{item.get('role', 'user')}: {item.get('text', '')}"
        for item in messages[-8:]
        if isinstance(item, dict)
    ) or "（暂无历史对话）"

    fact_text = (
        f"纠纷类型：{cfg['name']}\n"
        f"已收集事实：{json.dumps(answers, ensure_ascii=False)}\n"
        f"已整理证据：\n{evidence_text}\n"
        f"最近对话：\n{recent_messages}\n"
        f"用户最新输入：{user_input}"
    )

    context, sources = build_rag_context(fact_text + "\n" + user_input)

    mode_instruction = {
        "guide": "请继续引导用户补充事实。根据已收集事实，判断下一个最关键问题，一次只问一个问题。",
        "advice": "请给出证据缺口、风险提示和可能的维权路径建议，不要承诺任何结果。",
        "document": "请根据用户事实和所选文书类型，生成一份完整中文文书草稿；只输出文书正文。",
        "summary": "请简要总结用户已提供的信息，并列出下一步需要做的事。",
    }.get(mode, "请根据事实和参考资料给出谨慎、简短的辅助建议。")

    user_message = (
        f"任务模式：{mode}\n"
        f"文书类型：{payload.get('templateName', '未指定')}\n"
        f"当前步骤：{payload.get('step', 0)}\n\n"
        f"{mode_instruction}\n\n"
        f"用户事实：\n{fact_text}\n\n"
        f"参考资料：\n{context}\n\n"
        "请严格遵守系统提示中的合规要求。"
    )

    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": user_message},
    ], sources


def local_chat_reply(payload: dict) -> dict:
    cfg = get_cfg(payload.get("type", "labor"))
    mode = payload.get("mode", "guide")
    answers = payload.get("answers", {}) or {}
    if "answers" not in payload:
        answers = payload.get("answers", {}) or {}
    step = int(payload.get("step", len(answers)))
    checklist = payload.get("checklist", []) or []

    if mode == "document":
        content = build_document(payload.get("type", "labor"), answers)["content"]
        return {"reply": content, "source": "local-rule", "sources": []}

    if mode == "advice" or mode == "summary":
        missing = []
        if not answers.get("time"):
            missing.append("发生时间")
        if not answers.get("party"):
            missing.append("对方主体信息")
        if not answers.get("amount"):
            missing.append("涉及金额")
        reply = "初步建议：先补齐事实时间线和证据材料。当前需要重点补充：" + "、".join(missing or ["证据原件信息"]) + "。本建议不构成法律意见，不承诺任何结果，复杂案件请咨询执业律师。"
        return {"reply": reply, "source": "local-rule", "sources": []}

    result = next_question(payload.get("type", "labor"), step)
    return {"reply": result["question"], "source": "local-rule", "sources": []}


def ai_chat(payload: dict) -> dict:
    mode = payload.get("mode", "guide")
    try:
        messages, sources = build_chat_messages(payload, mode)
        reply = call_llm(messages)
        if sources:
            reply += "\n\n参考资料：" + "；".join(sources[:3])
        _, model, _ = model_config()
        return {"reply": reply, "source": "model", "model": model, "sources": sources}
    except Exception as exc:
        fallback = local_chat_reply(payload)
        fallback["degraded"] = True
        fallback["error"] = str(exc)
        return fallback


def next_question(key: str, step: int) -> dict:
    cfg = get_cfg(key)
    questions = cfg["questions"]
    if step >= len(questions):
        return {"done": True, "question": "资料已收集完成，请查看证据清单和文书草稿。"}
    return {"done": False, "step": step, "question": questions[step]}


def build_document(key: str, answers: dict) -> dict:
    cfg = get_cfg(key)
    now = date.today()
    today = f"{now.year}年{now.month}月{now.day}日"
    lines = [
        f"{cfg['name']}文书（草稿）",
        "",
        "申请人：__________  联系方式：__________",
        f"被申请人：{answers.get('party', '__________')}",
        "",
        "一、请求事项",
        f"1. {answers.get('goal', '依法维护申请人合法权益')}；",
        "2. 由对方承担相关费用。",
        "",
        "二、事实与理由",
        (
            f"本人于 {answers.get('time', '__________')} 遇到相关纠纷，"
            f"涉及金额约 {answers.get('amount', '__________')}。"
            f"书面约定情况：{answers.get('agreement', '暂无书面材料')}。"
            f"现向{cfg['authority']}提出本申请，恳请依法处理。"
        ),
        "",
        "三、证据清单",
    ]
    lines.extend(f"{i}. {name}" for i, name in enumerate(cfg["evidence"], 1))
    lines += ["", "此致", cfg["authority"], "", "申请人：__________", today, ""]
    lines.append("（本文书由工具生成，仅为草稿，不构成法律意见，不保证获得支持。）")
    return {"title": f"{cfg['name']}文书", "content": "\n".join(lines)}


class Handler(BaseHTTPRequestHandler):
    def _send(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.end_headers()
        self.wfile.write(body)

    def _body(self) -> dict:
        length = int(self.headers.get("Content-Length", 0))
        if not length:
            return {}
        return json.loads(self.rfile.read(length).decode("utf-8"))

    def do_OPTIONS(self) -> None:  # noqa: N802
        self._send(200, {})

    def do_GET(self) -> None:  # noqa: N802
        api_key, model, _ = model_config()
        if self.path == "/api/health":
            self._send(200, {"status": "ok", "modelConfigured": bool(api_key), "model": model})
        elif self.path == "/api/types":
            self._send(
                200,
                [
                    {"key": k, "name": v["name"], "desc": v["desc"]}
                    for k, v in DISPUTES.items()
                ],
            )
        else:
            self._send(404, {"error": "not found"})

    def do_POST(self) -> None:  # noqa: N802
        try:
            data = self._body()
            if self.path == "/api/agent/chat":
                self._send(200, next_question(data.get("type", "labor"), int(data.get("step", 0))))
            elif self.path == "/api/document":
                self._send(200, build_document(data.get("type", "labor"), data.get("answers", {})))
            elif self.path == "/api/chat":
                self._send(200, ai_chat(data))
            else:
                self._send(404, {"error": "not found"})
        except (ValueError, TypeError) as exc:
            self._send(400, {"error": str(exc)})
        except Exception as exc:
            self._send(500, {"error": str(exc)})

    def log_message(self, fmt: str, *args: object) -> None:
        print("[%s] %s" % (self.log_date_time_string(), fmt % args))


def demo() -> None:
    key = "consumer"
    answers = {
        "time": "2026年11月1日",
        "amount": "899元",
        "party": "某某电商平台某店铺",
        "agreement": "页面承诺七天无理由退货",
        "goal": "退货退款并赔偿损失",
    }
    for step in range(len(get_cfg(key)["questions"]) + 1):
        result = next_question(key, step)
        print(f"Q{step + 1}: {result['question']}")
    print("\n--- 文书草稿 ---")
    print(build_document(key, answers)["content"])


def main() -> None:
    if len(sys.argv) > 1 and sys.argv[1] == "demo":
        demo()
        return
    server = ThreadingHTTPServer(("127.0.0.1", 8000), Handler)
    api_key, model, _ = model_config()
    print("API 已启动: http://127.0.0.1:8000")
    print("模型已配置: " + ("是" if api_key else "否") + "，模型: " + model)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()


if __name__ == "__main__":
    main()
