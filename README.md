ChatPatrimoine is an LLM-powered conversational agent designed to provide information about historical Acadian archival images. The application helps users interact with Acadian visual history by generating descriptive metadata and contextual information for archive photographs.

Live demo: [https://images.chatacadien.ca/](https://images.chatacadien.ca/)

## Features

- Conversational interface for exploring Acadian historical images
- LLM-generated descriptions of archival photographs
- Historical context retrieval for images in the collection
- Example queries in sidebar to guide user interaction

## Technical Implementation

Configure image retrieval with the `IMAGE_SEARCH_K` (default `40`), `IMAGE_SEARCH_MIN_SCORE` (default `0.4`), and `IMAGE_RERANK_TOP_K` (default `20`) environment variables. Set the score between `0` and `1` and the two counts to positive integers. The rerank count can be at most the search count.

- **LangGraph**: Orchestration framework for agent workflows
- **Streamlit**: Web interface and UI components
- **Pinecone**: Vector database for embeddings and metadata storage 
- **OpenRouter API**: Gateway for accessing various language models
- **Voyage AI**: Embeddings and Reranker for semantic similarity context retrieval
- **Cloudflare R2**: Cloud storage for archival images
