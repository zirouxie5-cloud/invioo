import { NextResponse } from 'next/server';

const API_KEY = "sk-fe258e13a9774261a0afbd4caf83c502";

export async function POST(req: Request) {
  try {
    const { user_intent, user_role } = await req.json();

    const systemPrompt = `你是一个资深的财务风控架构师与 Prompt 工程师。你的任务是将用户的口语化业务需求转化为结构化的 AI 技能配置。
请根据用户的输入，分析业务逻辑与时序，并提取变量和推荐工作流。
必须严格返回如下JSON格式（不要返回任何其他内容，不要使用Markdown包裹）：
{
  "skill_meta": {
    "suggested_name": "技能名称，如：差旅打车时间合规性校验",
    "suggested_icon": "一个Emoji图标，如：🚗",
    "recommended_model": "推荐的大模型，如：DeepSeek-V4",
    "complexity_level": "medium"
  },
  "generated_prompt": "生成的详细系统提示词，包含角色设定、输入变量、判定规则、输出格式要求等。要求输出为JSON格式需在prompt中明确。",
  "variables_extracted": [
    {
      "variable_id": "英文变量名，如 invoice_date",
      "source_node": "来源节点类型，如 ocr_extraction, oa_api_integration 等",
      "description": "变量中文描述，如 发票票面开具日期"
    }
  ],
  "recommended_workflow": [
    { "step": 1, "node_type": "input", "label": "开始执行" },
    { "step": 2, "node_type": "model_ocr", "label": "OCR票据解析" },
    { "step": 3, "node_type": "api_request", "label": "查询OA出差台账" },
    { "step": 4, "node_type": "llm_logic", "label": "AI逻辑判定" },
    { "step": 5, "node_type": "output", "label": "结果分发" }
  ]
}`;

    // 使用 DeepSeek API 作为基础演示，支持 JSON Mode
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `用户身份：${user_role || '风控专员'}\n用户需求：${user_intent}` }
        ],
        response_format: { type: "json_object" },
        temperature: 0.1
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("API error:", errorText);
      return NextResponse.json({ error: "Failed to generate skill" }, { status: 500 });
    }

    const data = await response.json();
    const resultJson = JSON.parse(data.choices[0].message.content);

    return NextResponse.json(resultJson);
  } catch (error: any) {
    console.error("API error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
