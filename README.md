ChatPatrimoine is an LLM-powered conversational agent designed to provide information about historical Acadian archival images. The application helps users interact with Acadian visual history by generating descriptive metadata and contextual information for archive photographs.

Live demo: [https://images.chatacadien.ca/](https://images.chatacadien.ca/)

## Features

- Conversational interface for exploring Acadian historical images
- LLM-generated descriptions of archival photographs
- Historical context retrieval for images in the collection
- Example queries in sidebar to guide user interaction

## Technical Implementation

- **LangGraph**: Orchestration framework for agent workflows
- **Streamlit**: Web interface and UI components
- **Pinecone**: Vector database for embeddings and metadata storage
- **Chat models** use `~deepseek/deepseek-flash-latest` via OpenRouter, with `meta/muse-ember-1.1` as a fallback. `DEFAULT_MODEL`, `FALLBACK_MODEL`, `REASONING_EFFORT` (`low`), and `FALLBACK_REASONING_EFFORT` (`medium`) set the models and thinking levels.
- **Voice dictation** uses `ASR_MODEL` (`cohere/transcribe-2-nano`) with `ASR_FALLBACK_MODEL` (`qwen/qwen-audio-3.1-asr-flash`) via `/api/transcribe`.
- **Embeddings** use Voyage `voyage-4`, with `mongodb/voyage-4` through OpenRouter as a fallback.
- **Reranking** uses Voyage `rerank-3`, with `mongodb/rerank-3-lite` and `cohere/rerank-5-fast` as fallbacks.
- **Cloudflare R2**: Cloud storage for archival images

## Development checks

Install the development dependencies and run the lint and type checks from the project directory:

```sh
uv sync
uv run ruff check .
uv run pyright
```
