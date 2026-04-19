import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: "https://api.deepseek.com/v1",
  });

  try {
    const { paperAbstract, methodsDescription } = await req.json();

    if (!paperAbstract && !methodsDescription) {
      return NextResponse.json(
        { error: "Paper abstract or methods description is required" },
        { status: 400 }
      );
    }

    const prompt = `You are an expert peer reviewer with deep knowledge of scientific methodology, statistical rigor, and reproducibility standards. Provide a thorough critical review.

PAPER ABSTRACT:
${paperAbstract || "Not provided"}

METHODS DESCRIPTION:
${methodsDescription || "Not provided"}

Please provide a structured peer review with:

**1. OVERALL VERDICT** (Accept / Minor Revision / Major Revision / Reject) with a one-sentence summary.

**2. STRENGTHS**
- Theoretical contribution and significance
- Methodological rigor where present
- Data quality and scope
- Clarity of presentation

**3. CRITICAL WEAKNESSES** (categorized):
- **Methodology Issues**: Design flaws, inappropriate controls, sampling problems
- **Statistical Concerns**: Underpowered analysis, missing tests, inappropriate methods
- **Reproducibility Gaps**: Missing protocols, data availability, code accessibility
- **Interpretation Problems**: Overclaiming, confounds, causality issues
- **Writing/Presentation**: Unclear sections, missing details

**4. REVISION RECOMMENDATIONS** (numbered, specific, actionable)

**5. REVIEWER CONFIDENCE SCORES** (1–5):
   - Technical soundness
   - Novelty assessment
   - Clarity of writing

Format as a formal peer review report. Be rigorous but constructive.`;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: "You are a senior peer reviewer for top-tier scientific journals. Provide honest, thorough, and constructive criticism that meets journal standards." },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 2000,
    });

    const result = completion.choices[0]?.message?.content || "No response generated.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Failed to generate peer review. Please try again." },
      { status: 500 }
    );
  }
}