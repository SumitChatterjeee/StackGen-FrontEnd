import StreamParser from "./StreamParser";

const BASE_URL = "http://localhost:8080";

/**
 * Send a chat message to the streaming API.
 *
 * The API sends chunks as JSON like:
 *   {"text":"<message phase=\"planning\">"}
 *   {"text":"I will analyze"}
 *   {"text":"</message>"}
 *
 * IMPORTANT: Each chunk contains the ENTIRE text so far (cumulative),
 * not just the new portion. We track the last text we processed and
 * only feed the NEW text to the StreamParser to avoid duplication.
 *
 * @param {string|number} projectId
 * @param {string} message
 * @param {function} onEvent - Callback receiving parsed events from StreamParser
 */
export async function sendChatMessage(projectId, message, onEvent) {
  const token = localStorage.getItem("token");

  const response = await fetch(`${BASE_URL}/api/chat/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      projectId,
      message,
    }),
  });

  if (!response.ok) {
    throw new Error(`Chat API error: ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  const parser = new StreamParser();
  let lastText = ""; // Track the last text we fed to the parser

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    // Decode bytes to text and add to buffer
    buffer += decoder.decode(value, { stream: true });

    // Try to find complete JSON objects in the buffer
    let jsonStart = -1;
    let processedLength = 0;

    for (let i = 0; i < buffer.length; i++) {
      const ch = buffer[i];

      // Look for start of JSON
      if (ch === '{' && jsonStart === -1) {
        jsonStart = i;
      }

      // Look for end of JSON (matching closing brace)
      if (ch === '}' && jsonStart !== -1) {
        // Try to parse the JSON substring
        const jsonStr = buffer.substring(jsonStart, i + 1);
        try {
          const parsed = JSON.parse(jsonStr);
          if (parsed.text !== undefined) {
            const currentText = parsed.text;
            
            // Only feed the NEW text (diff from last time) to avoid duplication
            if (currentText.length > lastText.length) {
              const newText = currentText.substring(lastText.length);
              const events = parser.feed(newText);
              for (const event of events) {
                console.log("STREAM EVENT:", event);
                onEvent(event);
              }
            }
            
            // Update lastText to current cumulative text
            lastText = currentText;
          } else {
            // Handle other JSON fields
            onEvent(parsed);
          }
          processedLength = i + 1;
          jsonStart = -1;
        } catch (e) {
          // If parse fails, keep looking - might be nested
        }
      }
    }

    // Remove processed data from buffer
    if (processedLength > 0) {
      buffer = buffer.substring(processedLength);
    } else if (buffer.length > 10000) {
      // Safety: if buffer grows too large without finding JSON, clear it
      console.warn("Stream parser buffer overflow, clearing", buffer.length, "bytes");
      buffer = "";
    }
  }

  // Flush any remaining complete blocks after stream ends
  const finalEvents = parser.flush();
  for (const event of finalEvents) {
    console.log("FLUSH EVENT:", event);
    onEvent(event);
  }
}