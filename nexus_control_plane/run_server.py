import uvicorn

if __name__ == "__main__":
    # Switched to port 8888 to dodge Windows port restrictions
    uvicorn.run("src.api.server:app", host="0.0.0.0", port=8888, reload=True)