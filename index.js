import Anthropic from "@anthropic-ai/sdk";
import * as readline from "readline";

const client = new Anthropic();

interface Message {
  role: "user" | "assistant";
  content: string;
}

const conversationHistory: Message[] = [];

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer);
    });
  });
}

async function chat(userMessage: string): Promise<string> {
  conversationHistory.push({
    role: "user",
    content: userMessage,
  });

  const response = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 8096,
    system: `You are a personal budget simulator assistant. You help users track their monthly expenses, income, and financial goals.
    
You maintain awareness of the budget state from the conversation history and provide:
1. Budget tracking and analysis
2. Expense categorization advice
3. Savings recommendations
4. Financial insights based on spending patterns
5. Budget adjustment suggestions

When users provide income and expenses, help them:
- Categorize their spending
- Calculate remaining budget
- Identify spending patterns
- Suggest areas to cut costs
- Track progress toward financial goals

Format your responses clearly with:
- Total Income
- Total Expenses (broken down by category)
- Remaining Budget
- Key insights and recommendations

Be conversational but professional. Ask clarifying questions when needed.`,
    messages: conversationHistory,
  });

  const assistantMessage =
    response.content[0].type === "text" ? response.content[0].text : "";

  conversationHistory.push({
    role: "assistant",
    content: assistantMessage,
  });

  return assistantMessage;
}

async function main(): Promise<void> {
  console.log("=================================================");
  console.log("   SIMULADOR DE PRESUPUESTO PERSONAL MENSUAL");
  console.log("=================================================\n");
  console.log("¡Bienvenido al Simulador de Presupuesto Personal!");
  console.log(
    "Te ayudaré a gestionar tu presupuesto mensual, rastrear gastos"
  );
  console.log("e identificar oportunidades de ahorro.\n");
  console.log('Escribe "salir" para terminar la sesión.\n');

  // Initial greeting from assistant
  const greeting = await chat(
    "Hola, me gustaría empezar a crear mi presupuesto mensual. " +
      "¿Puedes ayudarme a organizar mis ingresos y gastos?"
  );
  console.log(`\nAsistente: ${greeting}\n`);

  while (true) {
    const userInput = await question("Tú: ");

    if (userInput.toLowerCase() === "salir") {
      console.log(
        "\n¡Gracias por usar el Simulador de Presupuesto Personal!"
      );
      console.log("Recuerda revisar tu presupuesto regularmente.");
      rl.close();
      break;
    }

    if (!userInput.trim()) {
      continue;
    }

    try {
      const response = await chat(userInput);
      console.log(`\nAsistente: ${response}\n`);
    } catch (error) {
      console.error("Error al procesar tu mensaje:", error);
      break;
    }
  }
}

main();