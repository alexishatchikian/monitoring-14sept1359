import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatAssistantProps {
  projectId: string;
  onClose: () => void;
}

export function ChatAssistant({ projectId, onClose }: ChatAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [project, setProject] = useState<any>(null);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [keyInput, setKeyInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [savingKey, setSavingKey] = useState(false);
  const [keyError, setKeyError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProject = async () => {
      const { data } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single();
      if (data) {
        setProject(data);
        if (data.chatgpt_api_key) {
          setApiKey(data.chatgpt_api_key);
        }
      }
    };
    fetchProject();
  }, [projectId]);

  const saveKey = async () => {
    if (!keyInput.trim()) return;
    setSavingKey(true);
    setKeyError(null);
    try {
      const testRes = await fetch('https://api.openai.com/v1/models', {
        headers: {
          Authorization: `Bearer ${keyInput.trim()}`,
        },
      });
      if (!testRes.ok) {
        throw new Error('invalid');
      }
      await supabase
        .from('projects')
        .update({ chatgpt_api_key: keyInput.trim() })
        .eq('id', projectId);
      setApiKey(keyInput.trim());
    } catch (err) {
      setKeyError("Clé API invalide");
    } finally {
      setSavingKey(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !apiKey) return;

    const userMessage = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `Tu aides l'utilisateur avec les données du projet suivant: ${JSON.stringify(
                project
              )}`,
            },
            ...newMessages,
          ],
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message || 'Erreur lors de la requête à ChatGPT.');
      }
      const assistantReply = data.choices?.[0]?.message?.content || 'Aucune réponse';
      setMessages((prev) => [...prev, { role: 'assistant', content: assistantReply }]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: err?.message || "Erreur lors de la requête à ChatGPT.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!apiKey) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white w-full max-w-md p-4 rounded shadow-lg flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Configurer ChatGPT</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
          </div>
          <input
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            className="border rounded px-2 py-1 mb-2"
            placeholder="Votre clé API ChatGPT"
          />
          {keyError && <p className="text-red-600 text-sm mb-2">{keyError}</p>}
          <button
            onClick={saveKey}
            disabled={savingKey}
            className="bg-blue-600 text-white px-3 py-1 rounded"
          >
            {savingKey ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-md p-4 rounded shadow-lg flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Assistant</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>
        <div className="flex-1 overflow-y-auto mb-4 space-y-2">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`p-2 rounded ${m.role === 'user' ? 'bg-blue-100 text-right' : 'bg-gray-100'}`}
            >
              {m.content}
            </div>
          ))}
          {loading && <div className="text-sm text-gray-500">Assistant est en train d'écrire...</div>}
        </div>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 border rounded px-2 py-1"
            placeholder="Posez votre question..."
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-3 py-1 rounded"
            disabled={loading}
          >
            Envoyer
          </button>
        </form>
      </div>
    </div>
  );
}
