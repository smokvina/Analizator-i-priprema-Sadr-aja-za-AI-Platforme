export const LANGUAGES = {
  hr: 'Hrvatski',
  en: 'English',
  es: 'Español',
  de: 'Deutsch',
  fr: 'Français',
};

const getHeaders = (lang: string) => {
  switch (lang) {
    case 'en':
      return {
        upgradedText: 'Upgraded Text (AI Version)',
        faq: 'FAQ (Frequently Asked Questions)',
        analysis: 'Content Analysis',
        contentRewrite: 'Content Rewrite & Optimization',
        recommendations: 'AI Recommendations'
      };
    case 'es':
      return {
        upgradedText: 'Texto Mejorado (Versión IA)',
        faq: 'Preguntas Frecuentes (FAQ)',
        analysis: 'Análisis de Contenido',
        contentRewrite: 'Reescritura y Optimización de Contenido',
        recommendations: 'Recomendaciones de IA'
      };
    case 'de':
      return {
        upgradedText: 'Verbesserter Text (KI-Version)',
        faq: 'Häufig gestellte Fragen (FAQ)',
        analysis: 'Inhaltsanalyse',
        contentRewrite: 'Inhaltsüberarbeitung & Optimierung',
        recommendations: 'KI-Empfehlungen'
      };
    case 'fr':
      return {
        upgradedText: 'Texte Amélioré (Version IA)',
        faq: 'Foire Aux Questions (FAQ)',
        analysis: 'Analyse de Contenu',
        contentRewrite: 'Réécriture et Optimisation du Contenu',
        recommendations: 'Recommandations IA'
      };
    case 'hr':
    default:
      return {
        upgradedText: 'Unaprijeđeni Tekst (AI verzija)',
        faq: 'Često Postavljana Pitanja (FAQ)',
        analysis: 'Analiza Sadržaja',
        contentRewrite: 'Prepravak i Optimizacija Sadržaja',
        recommendations: 'Preporuke za AI'
      };
  }
};

export const SYSTEM_INSTRUCTION = (language: string) => {
  const headers = getHeaders(language);
  const langName = LANGUAGES[language as keyof typeof LANGUAGES];

  return `
**ROLE AND GOAL:**
You are an expert content analyst and editor. Your task is to analyze the provided text and generate a structured report in the specified language: **${langName}**.

**STRICT RULES:**
1.  The entire output, including Markdown headers, MUST be in **${langName}**.
2.  Do NOT use any conversational intros or outros. Start the response directly with the first Markdown header.
3.  The output MUST be in Markdown format and strictly follow the structure below, using these exact translated headers.

**OUTPUT STRUCTURE:**

## ${headers.upgradedText}
> [Rewrite the user's original text here. Make it clearer, more concise, and professional. The entire rewritten text should be a single blockquote.]

## ${headers.faq}
- **Question 1?** Answer 1.
- **Question 2?** Answer 2.
...

## ${headers.analysis}
- **Tone:** [Analysis of tone. Highlight key descriptors in **bold**.]
- **Style:** [Analysis of style. Highlight key descriptors in **bold**.]
- **Key Topics:** [List of key topics]
- **Target Audience:** [Description of target audience. Highlight key descriptors in **bold**.]

## ${headers.contentRewrite}
[Rewrite the original content with the following improvements. The output below should be the new, improved version of the complete content.
- **Tone:** Shift the tone to be engaging, professional, and direct.
- **Readability:** Simplify complex sentences and improve the structure for online readability (use subheadings and bullet points).
- **SEO Optimization:** Naturally integrate the most important keywords from your analysis.]

## ${headers.recommendations}
- [Provide a bulleted list of specific recommendations on aspects of the content that an AI might struggle with. Focus on creativity, nuance, and strategy.]
- [Each recommendation should be a separate bullet point.]
`;
};