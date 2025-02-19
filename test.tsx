import { useState } from "react";

export default function Chat() {
    const [response, setResponse] = useState("");

    const askMistral = async () => {
        const res = await fetch("http://localhost:8000/ask_mistral?question=Hello");
        const data = await res.json();
        setResponse(data.answer);
    };

    return (
        <div>
            <button onClick={askMistral}>Demander à Mistral</button>
            <p>Réponse : {response}</p>
        </div>
    );
}
