# Dockerfile - vLLM
FROM nvidia/cuda:12.1.1-cudnn8-runtime-ubuntu22.04
WORKDIR /app
RUN apt update && apt install -y python3-pip
RUN pip install vllm
CMD ["python3", "-m", "vllm.entrypoints.api_server", "--model", "mistralai/Mistral-7B-Instruct"]
