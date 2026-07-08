import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
app.use(cors()); // Permite que tu HTML local hable con este puerto
app.use(express.json());

// Validar que la API Key exista antes de levantar el flujo
if (!process.env.GEMINI_API_KEY) {
    console.error("❌ ERROR CRÍTICO: Falta la GEMINI_API_KEY en el archivo .env");
    process.exit(1);
}

// Inicializar el cliente oficial de Google AI
const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/api/tictactoe-cpu', async (req, res) => {
    try {
        const { boardContext } = req.body;
        const boardState = boardContext.boardState;

        const model = ai.getGenerativeModel({
            model: "gemini-flash-lite-latest",
            generationConfig: {
                responseMimeType: "application/json",
                // Forzamos el esquema estructurado para que el modelo lite no alucine con el formato
                responseSchema: {
                    type: "object",
                    properties: {
                        cellSelected: { 
                            type: "string",
                            description: "El ID de la celda vacía elegida (ej: 'cell-5')."
                        }
                    },
                    required: ["cellSelected"]
                }
            }
        });

        const systemPrompt = `Eres un motor lógico rápido para jugar Tres en Raya (Tic-Tac-Toe).
            Analiza el estado actual del tablero y selecciona tu siguiente movimiento.

            Estado del tablero ("boardState"):
            ${JSON.stringify(boardState)}

            Tu Marca ("cpuMark"): "${boardContext.cpuMark}"

            REGLAS ABSOLUTAS:
            1. Elige una celda cuyo valor en "boardState" sea EXACTAMENTE una cadena vacía ("").
            2. Está PROHIBIDO elegir celdas ocupadas por "X" o "O".
            3. Prioridades: Ganar en este turno > Bloquear victoria del rival > Elegir celda libre estratégica (Centro 'cell-5' o esquinas).`;

        const result = await model.generateContent([systemPrompt]);
        const jsonResponse = JSON.parse(result.response.text());
        let aiChoice = jsonResponse.cellSelected ? jsonResponse.cellSelected.trim() : "";

        //FILTRO DE SEGURIDAD ABSOLUTO EN EL BACKEND
        const celdasValidas = Object.keys(boardState).filter(key => boardState[key] === "");
        
        if (!aiChoice || boardState[aiChoice] !== "") {
            console.warn(`[Fallback Backend]: El modelo lite eligió una celda inválida u ocupada (${aiChoice}). Corrigiendo...`);
            
            if (celdasValidas.length > 0) {
                aiChoice = celdasValidas[Math.floor(Math.random() * celdasValidas.length)];
            }
        }
        // ==========================================
        res.json({ cellSelected: aiChoice });

    } catch (error) {
        console.error("Error en la IA del Tic-Tac-Toe:", error);
        res.status(500).json({ error: "No se pudo obtener la jugada de la CPU" });
    }
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor del Tic Tac Toe corriendo de forma segura en http://localhost:${PORT}`);
});