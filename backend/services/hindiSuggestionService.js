const axios = require("axios");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

async function getHindiSuggestion(userInput) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

  const prompt = `
"${userInput}"
ऊपर दिए गए वाक्य में केवल वर्तनी या व्याकरण की गलती सुधारें।
अगर कोई गलती नहीं है, तो वही वाक्य बिना बदलाव के लौटाएँ।
केवल सुधरा हुआ वाक्य दें, कोई अतिरिक्त व्याख्या या उद्धरण चिह्न न जोड़ें।
`;

  try {
    const response = await axios.post(
      url,
      {
        contents: [{ parts: [{ text: prompt }] }],
      },
      {
        headers: { "Content-Type": "application/json" },
      }
    );

    let suggestion =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text || userInput;

    suggestion = suggestion.trim().replace(/^["“”]+|["“”]+$/g, "");

    return suggestion;
  } catch (error) {
    console.error("❌ Gemini API Error:", error?.response?.data || error.message);
    return userInput;
  }
}

module.exports = { getHindiSuggestion };
